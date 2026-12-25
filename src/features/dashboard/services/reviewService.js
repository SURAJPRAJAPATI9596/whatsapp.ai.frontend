import { API_ENDPOINTS } from "../../../services/api/apiEndpoints";
import { axiosInstance } from "../../../services/api/axiosInstance";

const validateReviewResponse = (data) => {
  if (!Array.isArray(data?.reviews)) {
    throw new Error("The reviews response was invalid.");
  }
  return data.reviews;
};

export const fetchReviews = async (signal) => {
  const { data } = await axiosInstance.get(API_ENDPOINTS.reviews, { signal });
  return validateReviewResponse(data);
};

export const createReview = async (review) => {
  const { data } = await axiosInstance.post(API_ENDPOINTS.reviews, review);
  if (data?.success !== true || !data.review?.id) {
    throw new Error("The review response was invalid.");
  }
};

export const updateReview = async (reviewId, review) => {
  const { data } = await axiosInstance.put(
    API_ENDPOINTS.review(reviewId),
    review,
  );
  if (data?.success !== true || !data.review?.id) {
    throw new Error("The review response was invalid.");
  }
};

export const deleteReview = async (reviewId) => {
  const { data } = await axiosInstance.delete(API_ENDPOINTS.review(reviewId));
  if (data?.success !== true) {
    throw new Error("The review could not be deleted.");
  }
};
