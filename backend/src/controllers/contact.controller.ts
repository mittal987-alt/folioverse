import type { Request, RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  createPublicContactMessage,
  deleteContactMessage,
  listContactMessages,
  updateContactMessage,
} from "../services/contact.service.js";
import type {
  ContactMessageInput,
  ContactMessageStatusInput,
  InboxQuery,
} from "../validators/contact.validator.js";

const getInboxQuery = (request: Request): InboxQuery =>
  request.validatedQuery as InboxQuery;

export const submitContactMessageController: RequestHandler = async (
  request,
  response,
) => {
  const { username } = request.params as { username: string };
  const input = request.body as ContactMessageInput;
  if (!input.website?.trim()) {
    await createPublicContactMessage(username, input);
  }
  response.status(201).json({
    success: true,
    message: "Thanks for reaching out. Your message has been delivered.",
    data: { accepted: true },
  });
};

export const listContactMessagesController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const inbox = await listContactMessages(
    getAuthUserId(request),
    getInboxQuery(request),
  );
  response.status(200).json({ success: true, data: inbox });
};

export const updateContactMessageController: RequestHandler = async (
  request,
  response,
) => {
  const { id } = request.params as { id: string };
  const message = await updateContactMessage(
    getAuthUserId(request),
    id,
    request.body as ContactMessageStatusInput,
  );
  response.setHeader("Cache-Control", "private, no-store");
  response.status(200).json({ success: true, data: { message } });
};

export const deleteContactMessageController: RequestHandler = async (
  request,
  response,
) => {
  const { id } = request.params as { id: string };
  await deleteContactMessage(getAuthUserId(request), id);
  response.status(200).json({
    success: true,
    message: "Contact message deleted",
    data: {},
  });
};
