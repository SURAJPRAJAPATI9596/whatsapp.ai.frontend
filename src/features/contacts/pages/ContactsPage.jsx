import { MessageSquareText, Phone, Search, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../../../components/common/EmptyState";
import { ErrorState } from "../../../components/common/ErrorState";
import { LoadingState } from "../../../components/common/LoadingState";
import { PageHeader } from "../../../components/common/PageHeader";
import { useWhatsapp } from "../../auth/hooks/useWhatsapp";
import { fetchContacts } from "../services/contactService";

const getContactName = (contact) =>
  contact.name || contact.pushname || contact.phoneNumber;

const getInitials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export function ContactsPage() {
  const { isLoggedIn, statusLoaded } = useWhatsapp();
  const [contacts, setContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const isLoading = isLoggedIn && !hasLoaded;

  useEffect(() => {
    if (!isLoggedIn) {
      return undefined;
    }

    const controller = new AbortController();

    fetchContacts(controller.signal)
      .then((result) => {
        setContacts(result);
        setError("");
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setHasLoaded(true);
        }
      });

    return () => controller.abort();
  }, [isLoggedIn, reloadKey]);

  const filteredContacts = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();

    if (!query) {
      return contacts;
    }

    return contacts.filter((contact) =>
      [contact.name, contact.pushname, contact.phoneNumber, contact.id]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase().includes(query)),
    );
  }, [contacts, searchTerm]);

  return (
    <>
      <section className="card panel-card contacts-directory">
        <div className="card-header contacts-directory-header">
          <div>
            <p className="section-label">WhatsApp directory</p>
            <h2 className="card-title">
              {isLoggedIn ? `${contacts.length} contacts` : "Your contacts"}
            </h2>
          </div>
          {isLoggedIn && (
            <label
              className="search-field contacts-search"
              htmlFor="contacts-search"
            >
              <Search aria-hidden="true" size={15} />
              <input
                id="contacts-search"
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search name or number"
                type="search"
                value={searchTerm}
              />
            </label>
          )}
        </div>

        {!statusLoaded ? (
          <LoadingState label="Checking WhatsApp connection…" />
        ) : !isLoggedIn ? (
          <EmptyState
            title="Connect WhatsApp to view contacts"
            description="Your WhatsApp contacts will appear here after the account is connected."
          />
        ) : isLoading ? (
          <LoadingState label="Loading WhatsApp contacts…" />
        ) : error ? (
          <div className="contacts-load-error">
            <ErrorState description={error} title="Could not load contacts" />
            <button
              className="button button--secondary button--small"
              onClick={() => {
                setHasLoaded(false);
                setReloadKey((key) => key + 1);
              }}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : filteredContacts.length === 0 ? (
          <EmptyState
            title={
              searchTerm ? "No matching contacts" : "No WhatsApp contacts found"
            }
            description={
              searchTerm
                ? "Try another name or phone number."
                : "No contacts were returned by WhatsApp."
            }
          />
        ) : (
          <div className="contacts-list contacts-list--directory">
            {filteredContacts.map((contact) => {
              const name = getContactName(contact);

              return (
                <article className="contact-card flex" key={contact.id}>
                  <div className="contact-card-top">
                    <div aria-hidden="true" className="avatar avatar--large">
                      {getInitials(name)}
                    </div>
                    <div className="contact-directory-name">
                      <h3>{name}</h3>
                      <p>
                        {contact.isGroup ? (
                          <>
                            <UsersRound aria-hidden="true" size={13} />
                            Group
                          </>
                        ) : (
                          <>
                            <Phone aria-hidden="true" size={13} />
                            {contact.phoneNumber || "Phone number unavailable"}
                          </>
                        )}
                      </p>
                    </div>
                    <Link
                      aria-label={`Open chat with ${name}`}
                      className="button button--secondary button--small"
                      to={`/inbox?chatId=${encodeURIComponent(contact.id)}`}
                    >
                      <MessageSquareText aria-hidden="true" size={14} />
                      Message
                    </Link>
                  </div>
                  {contact.isMyContact === false && (
                    <span className="contact-source-label">
                      Not saved in phone contacts
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
