import type { RequestHandler } from "express";
import { BadRequestError } from "../utils/errors.js";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  applyResumeToProfile,
  approveResumeExtraction,
  deleteResume,
  getResume,
  getResumeFile,
  listResumes,
  parseResume,
  uploadResume,
} from "../services/resume.service.js";
import type { ResumeExtraction } from "../ai/validators/ai.validator.js";

export const uploadResumeController: RequestHandler = async (request, response) => {
  if (!request.file) {
    throw new BadRequestError("Resume PDF file is required", "RESUME_FILE_REQUIRED");
  }
  const resume = await uploadResume(getAuthUserId(request), request.file);
  response.setHeader("Cache-Control", "private, no-store");
  response.status(201).json({
    success: true,
    message: "Resume uploaded securely",
    data: { resume },
  });
};

export const parseResumeController: RequestHandler = async (request, response) => {
  const { resumeId } = request.body as { resumeId: string; consentToAI: true };
  const result = await parseResume(resumeId, getAuthUserId(request));
  response.setHeader("Cache-Control", "private, no-store");
  response.status(200).json({
    success: true,
    message: "Resume parsed for review",
    data: result,
  });
};

export const getResumeController: RequestHandler = async (request, response) => {
  const { id } = request.params as { id: string };
  const resume = await getResume(id, getAuthUserId(request));
  response.setHeader("Cache-Control", "private, no-store");
  response.status(200).json({ success: true, data: { resume } });
};

export const listResumesController: RequestHandler = async (request, response) => {
  const resumes = await listResumes(getAuthUserId(request));
  response.setHeader("Cache-Control", "private, no-store");
  response.status(200).json({ success: true, data: { resumes } });
};

export const getResumeFileController: RequestHandler = async (request, response) => {
  const { id } = request.params as { id: string };
  const file = await getResumeFile(id, getAuthUserId(request));
  response.setHeader("Cache-Control", "private, no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Content-Type", "application/pdf");
  response.setHeader("Content-Disposition", 'inline; filename="resume.pdf"');
  response.status(200).send(file);
};

export const approveResumeController: RequestHandler = async (request, response) => {
  const { id } = request.params as { id: string };
  const { extraction } = request.body as { extraction: ResumeExtraction };
  const resume = await approveResumeExtraction(
    id,
    getAuthUserId(request),
    extraction,
  );
  response.setHeader("Cache-Control", "private, no-store");
  response.status(200).json({
    success: true,
    message: "Reviewed extraction saved privately",
    data: { resume },
  });
};

export const applyResumeController: RequestHandler = async (request, response) => {
  const { id } = request.params as { id: string };
  const summary = await applyResumeToProfile(id, getAuthUserId(request));
  response.status(200).json({
    success: true,
    message: "Resume data imported into your profile",
    data: summary,
  });
};

export const deleteResumeController: RequestHandler = async (request, response) => {
  const { id } = request.params as { id: string };
  await deleteResume(id, getAuthUserId(request));
  response.status(200).json({
    success: true,
    message: "Resume removed",
    data: {},
  });
};
