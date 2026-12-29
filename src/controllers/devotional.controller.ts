import { Request, Response } from "express";
import { AppDataSource } from "../config/database";
import { Devotional } from "../entities/Devotional.entity";
import { Between } from "typeorm";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

export async function getAllDevotionals(req: Request, res: Response) {
  try {
    const devotionalRepo = AppDataSource.getRepository(Devotional);
    const devotionals = await devotionalRepo.find({
      order: { created_at: 'DESC' }
    });
    return res.status(200).json({ success: true, devotionals });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve devotionals.", error: getErrorMessage(error) });
  }
}

export async function toggleDevotionalPublish(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { is_published } = req.body;

    if (typeof is_published !== "boolean") {
      return res.status(400).json({ success: false, message: "is_published must be a boolean." });
    }

    const devotionalRepo = AppDataSource.getRepository(Devotional);
    const devotional = await devotionalRepo.findOne({ where: { id } });
    
    if (!devotional) {
      return res.status(404).json({ success: false, message: "Devotional not found." });
    }

    devotional.is_published = is_published;
    devotional.publish_date = is_published ? new Date() : undefined;
    await devotionalRepo.save(devotional);

    return res.status(200).json({ success: true, devotional });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update devotional.", error: getErrorMessage(error) });
  }
}

export async function getTodayDevotional(req: Request, res: Response) {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const devotionalRepo = AppDataSource.getRepository(Devotional);
    const devotional = await devotionalRepo.findOne({
      where: {
        is_published: true,
        publish_date: Between(todayStart, todayEnd)
      }
    });

    if (!devotional) {
      return res.status(404).json({ success: false, message: "No devotional published for today." });
    }

    return res.status(200).json({ success: true, devotional });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve today's devotional.", error: getErrorMessage(error) });
  }
}

// Re-exported from admin controller for backward compatibility on the devotional router
export { addDevotional, addMultipleDevotionals } from "./admin.controller";

export async function getDevotionalById(req: import("express").Request, res: import("express").Response) {
  try {
    const devotionalRepo = AppDataSource.getRepository(Devotional);
    const devotional = await devotionalRepo.findOne({ where: { id: req.params.id } });
    if (!devotional) return res.status(404).json({ success: false, message: "Devotional not found." });
    return res.status(200).json({ success: true, devotional });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve devotional.", error: error instanceof Error ? error.message : String(error) });
  }
}

export async function updateDevotional(req: import("express").Request, res: import("express").Response) {
  try {
    const devotionalRepo = AppDataSource.getRepository(Devotional);
    const devotional = await devotionalRepo.findOne({ where: { id: req.params.id } });
    
    if (!devotional) return res.status(404).json({ success: false, message: "Devotional not found." });
    
    // Merge updates into the entity
    devotionalRepo.merge(devotional, req.body);
    await devotionalRepo.save(devotional);
    
    return res.status(200).json({ success: true, devotional });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update devotional.", error: error instanceof Error ? error.message : String(error) });
  }
}

export async function deleteDevotional(req: import("express").Request, res: import("express").Response) {
  try {
    const devotionalRepo = AppDataSource.getRepository(Devotional);
    const devotional = await devotionalRepo.findOne({ where: { id: req.params.id } });
    
    if (!devotional) return res.status(404).json({ success: false, message: "Devotional not found." });
    
    await devotionalRepo.remove(devotional);
    return res.status(200).json({ success: true, message: "Devotional deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete devotional.", error: error instanceof Error ? error.message : String(error) });
  }
}

