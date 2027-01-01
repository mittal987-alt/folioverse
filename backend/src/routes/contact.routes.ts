import { rateLimit } from "express-rate-limit";
import { Router } from "express";
import {
  deleteContactMessageController,
  listContactMessagesController,
  submitContactMessageController,
  updateContactMessageController,
} from "../controllers/contact.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.js";
import {
  contactMessageParamsSchema,
  contactMessageSchema,
  contactUsernameParamsSchema,
  inboxQuerySchema,
  updateContactMessageSchema,
} from "../validators/contact.validator.js";

const contactRoutes = Router();
const publicContactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      success: false,
      message: "Too many contact submissions. Please try again later.",
      code: "CONTACT_RATE_LIMITED",
    });
  },
});

contactRoutes.post(
  "/api/contact/:username",
  publicContactLimiter,
  validateParams(contactUsernameParamsSchema),
  validateBody(contactMessageSchema),
  submitContactMessageController,
);
contactRoutes.get(
  "/api/contact/inbox",
  authenticate,
  validateQuery(inboxQuerySchema),
  listContactMessagesController,
);
contactRoutes.patch(
  "/api/contact/inbox/:id",
  authenticate,
  validateParams(contactMessageParamsSchema),
  validateBody(updateContactMessageSchema),
  updateContactMessageController,
);
contactRoutes.delete(
  "/api/contact/inbox/:id",
  authenticate,
  validateParams(contactMessageParamsSchema),
  deleteContactMessageController,
);

export default contactRoutes;
