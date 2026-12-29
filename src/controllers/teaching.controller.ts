import { Request, Response } from "express";
import { AppDataSource } from "../config/database";
import { Teaching } from "../entities/Teaching.entity";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

const REQUIRED_FIELDS = ["title", "speaker", "date", "youtube_url", "category"] as const;

export async function addTeaching(req: Request, res: Response) {
  try {
    const missing = REQUIRED_FIELDS.filter((f) => !req.body[f]);
    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(", ")}.`,
      });
    }

    const teachingRepo = AppDataSource.getRepository(Teaching);
    const teaching = teachingRepo.create({ ...req.body, is_published: false });
    await teachingRepo.save(teaching);
    return res.status(201).json({ success: true, teaching });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to add teaching.", error: getErrorMessage(error) });
  }
}

export async function getAllTeachings(req: Request, res: Response) {
  try {
    const teachingRepo = AppDataSource.getRepository(Teaching);
    const filter: any = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.is_published !== undefined) {
      filter.is_published = req.query.is_published === "true";
    }

    const teachings = await teachingRepo.find({
      where: filter,
      order: { date: 'DESC' }
    });
    return res.status(200).json({ success: true, teachings });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve teachings.", error: getErrorMessage(error) });
  }
}

export async function getPublishedTeachings(req: Request, res: Response) {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;

    const teachingRepo = AppDataSource.getRepository(Teaching);
    const filter: any = { is_published: true };
    if (req.query.category) filter.category = req.query.category;

    const [teachings, total] = await Promise.all([
      teachingRepo.find({
        where: filter,
        order: { date: 'DESC' },
        skip,
        take: limit
      }),
      teachingRepo.count({ where: filter })
    ]);

    return res.status(200).json({ success: true, data: teachings, total, page, limit });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve teachings.", error: getErrorMessage(error) });
  }
}

export async function getTeachingById(req: Request, res: Response) {
  try {
    const teachingRepo = AppDataSource.getRepository(Teaching);
    const teaching = await teachingRepo.findOne({ where: { id: req.params.id } });
    if (!teaching) {
      return res.status(404).json({ success: false, message: "Teaching not found." });
    }
    return res.status(200).json({ success: true, teaching });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve teaching.", error: getErrorMessage(error) });
  }
}

export async function updateTeaching(req: Request, res: Response) {
  try {
    const teachingRepo = AppDataSource.getRepository(Teaching);
    const teaching = await teachingRepo.findOne({ where: { id: req.params.id } });
    
    if (!teaching) {
      return res.status(404).json({ success: false, message: "Teaching not found." });
    }
    
    teachingRepo.merge(teaching, req.body);
    await teachingRepo.save(teaching);
    
    return res.status(200).json({ success: true, teaching });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update teaching.", error: getErrorMessage(error) });
  }
}

export async function toggleTeachingPublish(req: Request, res: Response) {
  try {
    const { is_published } = req.body;
    if (typeof is_published !== "boolean") {
      return res.status(400).json({ success: false, message: "is_published must be a boolean." });
    }

    const teachingRepo = AppDataSource.getRepository(Teaching);
    const teaching = await teachingRepo.findOne({ where: { id: req.params.id } });
    
    if (!teaching) {
      return res.status(404).json({ success: false, message: "Teaching not found." });
    }
    
    teaching.is_published = is_published;
    await teachingRepo.save(teaching);
    
    return res.status(200).json({ success: true, teaching });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update teaching.", error: getErrorMessage(error) });
  }
}

export async function deleteTeaching(req: Request, res: Response) {
  try {
    const teachingRepo = AppDataSource.getRepository(Teaching);
    const teaching = await teachingRepo.findOne({ where: { id: req.params.id } });
    
    if (!teaching) {
      return res.status(404).json({ success: false, message: "Teaching not found." });
    }
    
    await teachingRepo.remove(teaching);
    return res.status(200).json({ success: true, message: "Teaching deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete teaching.", error: getErrorMessage(error) });
  }
}

export async function toggleTeachingFeatured(req: Request, res: Response) {
  try {
    const { is_featured } = req.body;
    if (typeof is_featured !== "boolean") {
      return res.status(400).json({ success: false, message: "is_featured must be a boolean." });
    }
    
    const teachingRepo = AppDataSource.getRepository(Teaching);
    
    // Max 3 featured — only enforce when adding a new featured
    if (is_featured) {
      const featuredCount = await teachingRepo.count({ where: { is_featured: true } });
      if (featuredCount >= 3) {
        return res.status(400).json({
          success: false,
          message: "You can only feature up to 3 teachings. Remove a featured teaching first.",
        });
      }
    }
    
    const teaching = await teachingRepo.findOne({ where: { id: req.params.id } });
    if (!teaching) {
      return res.status(404).json({ success: false, message: "Teaching not found." });
    }
    
    teaching.is_featured = is_featured;
    await teachingRepo.save(teaching);
    
    return res.status(200).json({ success: true, teaching });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update teaching.", error: getErrorMessage(error) });
  }
}
