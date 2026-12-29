import { Request, Response } from "express";
import { AppDataSource } from "../config/database";
import { VideoTestimony } from "../entities/VideoTestimony.entity";
import { WrittenTestimony } from "../entities/WrittenTestimony.entity";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

export const videoTestimonyValidation = [];
export const writtenTestimonyValidation = [];

export async function addVideoTestimony(req: Request, res: Response) {
  try {
    const { title, name, youtube_url } = req.body;
    if (!title || !name || !youtube_url) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: title, name, youtube_url.",
      });
    }

    const videoRepo = AppDataSource.getRepository(VideoTestimony);
    const testimony = videoRepo.create({ title, name, youtube_url, is_featured: false, is_published: false });
    await videoRepo.save(testimony);
    return res.status(201).json({ success: true, testimony });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to add video testimony.", error: getErrorMessage(error) });
  }
}

export async function getAllVideoTestimonies(req: Request, res: Response) {
  try {
    const videoRepo = AppDataSource.getRepository(VideoTestimony);
    const testimonies = await videoRepo.find({ order: { created_at: 'DESC' } });
    return res.status(200).json({ success: true, testimonies });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve video testimonies.", error: getErrorMessage(error) });
  }
}

export async function getPublishedVideoTestimonies(req: Request, res: Response) {
  try {
    const videoRepo = AppDataSource.getRepository(VideoTestimony);
    const testimonies = await videoRepo.find({ 
      where: { is_published: true },
      order: { is_featured: 'DESC', created_at: 'DESC' }
    });
    return res.status(200).json({ success: true, testimonies });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve video testimonies.", error: getErrorMessage(error) });
  }
}

export async function toggleVideoPublish(req: Request, res: Response) {
  try {
    const { is_published } = req.body;
    if (typeof is_published !== "boolean") {
      return res.status(400).json({ success: false, message: "is_published must be a boolean." });
    }

    const videoRepo = AppDataSource.getRepository(VideoTestimony);
    const testimony = await videoRepo.findOne({ where: { id: req.params.id } });
    
    if (!testimony) {
      return res.status(404).json({ success: false, message: "Video testimony not found." });
    }
    
    testimony.is_published = is_published;
    await videoRepo.save(testimony);
    
    return res.status(200).json({ success: true, testimony });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update video testimony.", error: getErrorMessage(error) });
  }
}

export async function setVideoFeatured(req: Request, res: Response) {
  try {
    const { is_featured } = req.body;
    if (typeof is_featured !== "boolean") {
      return res.status(400).json({ success: false, message: "is_featured must be a boolean." });
    }

    const videoRepo = AppDataSource.getRepository(VideoTestimony);
    
    if (is_featured) {
      await videoRepo.update({ is_featured: true }, { is_featured: false });
    }

    const testimony = await videoRepo.findOne({ where: { id: req.params.id } });
    if (!testimony) {
      return res.status(404).json({ success: false, message: "Video testimony not found." });
    }
    
    testimony.is_featured = is_featured;
    await videoRepo.save(testimony);
    
    return res.status(200).json({ success: true, testimony });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update video testimony.", error: getErrorMessage(error) });
  }
}

export async function deleteVideoTestimony(req: Request, res: Response) {
  try {
    const videoRepo = AppDataSource.getRepository(VideoTestimony);
    const testimony = await videoRepo.findOne({ where: { id: req.params.id } });
    
    if (!testimony) {
      return res.status(404).json({ success: false, message: "Video testimony not found." });
    }
    
    await videoRepo.remove(testimony);
    return res.status(200).json({ success: true, message: "Video testimony deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete video testimony.", error: getErrorMessage(error) });
  }
}

export async function submitWrittenTestimony(req: Request, res: Response) {
  try {
    const { name, story } = req.body;
    if (!name || !story) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: name, story.",
      });
    }

    const writtenRepo = AppDataSource.getRepository(WrittenTestimony);
    const testimony = writtenRepo.create({
      name,
      role: req.body.role,
      phone: req.body.phone,
      email: req.body.email,
      title: req.body.title,
      story,
      is_approved: false,
      is_published: false,
    });
    await writtenRepo.save(testimony);
    return res.status(201).json({ success: true, testimony });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to submit testimony.", error: getErrorMessage(error) });
  }
}

export async function getAllWrittenTestimonies(req: Request, res: Response) {
  try {
    const writtenRepo = AppDataSource.getRepository(WrittenTestimony);
    const testimonies = await writtenRepo.find({ order: { created_at: 'DESC' } });
    return res.status(200).json({ success: true, testimonies });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve written testimonies.", error: getErrorMessage(error) });
  }
}

export async function getPublishedWrittenTestimonies(req: Request, res: Response) {
  try {
    const writtenRepo = AppDataSource.getRepository(WrittenTestimony);
    const testimonies = await writtenRepo.find({ 
      where: { is_approved: true, is_published: true },
      order: { created_at: 'DESC' }
    });
    return res.status(200).json({ success: true, testimonies });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve written testimonies.", error: getErrorMessage(error) });
  }
}

export async function approveWrittenTestimony(req: Request, res: Response) {
  try {
    const { is_approved } = req.body;
    if (typeof is_approved !== "boolean") {
      return res.status(400).json({ success: false, message: "is_approved must be a boolean." });
    }

    const writtenRepo = AppDataSource.getRepository(WrittenTestimony);
    const testimony = await writtenRepo.findOne({ where: { id: req.params.id } });
    
    if (!testimony) {
      return res.status(404).json({ success: false, message: "Written testimony not found." });
    }
    
    testimony.is_approved = is_approved;
    if (!is_approved) {
      testimony.is_published = false;
    }
    await writtenRepo.save(testimony);
    
    return res.status(200).json({ success: true, testimony });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update written testimony.", error: getErrorMessage(error) });
  }
}

export async function toggleWrittenPublish(req: Request, res: Response) {
  try {
    const { is_published } = req.body;
    if (typeof is_published !== "boolean") {
      return res.status(400).json({ success: false, message: "is_published must be a boolean." });
    }

    const writtenRepo = AppDataSource.getRepository(WrittenTestimony);
    const testimony = await writtenRepo.findOne({ where: { id: req.params.id } });
    
    if (!testimony) {
      return res.status(404).json({ success: false, message: "Written testimony not found." });
    }
    
    if (is_published && !testimony.is_approved) {
      return res.status(400).json({ success: false, message: "Cannot publish a testimony that has not been approved." });
    }
    
    testimony.is_published = is_published;
    await writtenRepo.save(testimony);
    
    return res.status(200).json({ success: true, testimony });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update written testimony.", error: getErrorMessage(error) });
  }
}

export async function deleteWrittenTestimony(req: Request, res: Response) {
  try {
    const writtenRepo = AppDataSource.getRepository(WrittenTestimony);
    const testimony = await writtenRepo.findOne({ where: { id: req.params.id } });
    
    if (!testimony) {
      return res.status(404).json({ success: false, message: "Written testimony not found." });
    }
    
    await writtenRepo.remove(testimony);
    return res.status(200).json({ success: true, message: "Written testimony deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete written testimony.", error: getErrorMessage(error) });
  }
}
