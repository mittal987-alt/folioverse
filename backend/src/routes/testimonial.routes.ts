import { rateLimit } from "express-rate-limit";
import { Router } from "express";
import {
  createTestimonialController,
  deleteTestimonialController,
  listTestimonialsController,
  submitTestimonialController,
  updateTestimonialController,
} from "../controllers/testimonial.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import {
  testimonialCreateSchema,
  testimonialParamsSchema,
  testimonialPublicSchema,
  testimonialUpdateSchema,
  testimonialUsernameParamsSchema,
} from "../validators/testimonial.validator.js";

const testimonialRoutes = Router();
const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      success: false,
      message: "Too many testimonial submissions. Please try again later.",
      code: "TESTIMONIAL_RATE_LIMITED",
    });
  },
});

testimonialRoutes.post(
  "/api/testimonials/:username",
  publicLimiter,
  validateParams(testimonialUsernameParamsSchema),
  validateBody(testimonialPublicSchema),
  submitTestimonialController,
);
testimonialRoutes.get("/api/testimonials", authenticate, listTestimonialsController);
testimonialRoutes.post("/api/testimonials", authenticate, validateBody(testimonialCreateSchema), createTestimonialController);
testimonialRoutes.patch("/api/testimonials/:id", authenticate, validateParams(testimonialParamsSchema), validateBody(testimonialUpdateSchema), updateTestimonialController);
testimonialRoutes.delete("/api/testimonials/:id", authenticate, validateParams(testimonialParamsSchema), deleteTestimonialController);

export default testimonialRoutes;
