import { useContext } from "react";
import { WhatsappContext } from "../context/WhatsappContext";

export function useWhatsapp() {
  const context = useContext(WhatsappContext);

  if (!context) {
    throw new Error("useWhatsapp must be used within a WhatsappProvider.");
  }

  return context;
}
