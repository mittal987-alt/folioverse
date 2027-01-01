import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  createTestimonial,
  deleteTestimonial,
  listTestimonials,
  submitPublicTestimonial,
  updateTestimonial,
} from "../services/testimonial.service.js";
import type {
  TestimonialCreateInput,
  TestimonialPublicInput,
  TestimonialUpdateInput,
} from "../validators/testimonial.validator.js";

export const submitTestimonialController: RequestHandler = async (request, response) => {
  const { username } = request.params as { username: string };
  const input = request.body as TestimonialPublicInput;
  if (!input.website?.trim()) await submitPublicTestimonial(username, input);
  response.status(201).json({
    success: true,
    message: "Thank you. Your testimonial is awaiting approval.",
    data: { accepted: true },
  });
};

export const listTestimonialsController: RequestHandler = async (request, response) => {
  const testimonials = await listTestimonials(getAuthUserId(request));
  response.setHeader("Cache-Control", "private, no-store");
  response.status(200).json({ success: true, data: { testimonials } });
};

export const createTestimonialController: RequestHandler = async (request, response) => {
  const testimonial = await createTestimonial(getAuthUserId(request), request.body as TestimonialCreateInput);
  response.status(201).json({ success: true, data: { testimonial } });
};

export const updateTestimonialController: RequestHandler = async (request, response) => {
  const { id } = request.params as { id: string };
  const testimonial = await updateTestimonial(getAuthUserId(request), id, request.body as TestimonialUpdateInput);
  response.status(200).json({ success: true, data: { testimonial } });
};

export const deleteTestimonialController: RequestHandler = async (request, response) => {
  const { id } = request.params as { id: string };
  await deleteTestimonial(getAuthUserId(request), id);
  response.status(200).json({ success: true, message: "Testimonial deleted", data: {} });
};
