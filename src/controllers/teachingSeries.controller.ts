import { Request, Response } from "express";
import { AppDataSource } from "../config/database";
import { TeachingSeries } from "../entities/TeachingSeries.entity";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

export async function addSeries(req: Request, res: Response) {
  try {
    const { title, playlist_url } = req.body;
    if (!title || !playlist_url) {
      return res.status(400).json({ success: false, message: "title and playlist_url are required." });
    }
    const seriesRepo = AppDataSource.getRepository(TeachingSeries);
    const series = seriesRepo.create({ ...req.body, is_published: false });
    await seriesRepo.save(series);
    return res.status(201).json({ success: true, series });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to add series.", error: getErrorMessage(error) });
  }
}

export async function getAllSeries(req: Request, res: Response) {
  try {
    const seriesRepo = AppDataSource.getRepository(TeachingSeries);
    const series = await seriesRepo.find({ order: { created_at: 'DESC' } });
    return res.status(200).json({ success: true, series });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve series.", error: getErrorMessage(error) });
  }
}

export async function getPublishedSeries(req: Request, res: Response) {
  try {
    const seriesRepo = AppDataSource.getRepository(TeachingSeries);
    const series = await seriesRepo.find({ 
      where: { is_published: true },
      order: { created_at: 'DESC' }
    });
    return res.status(200).json({ success: true, series });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve series.", error: getErrorMessage(error) });
  }
}

export async function updateSeries(req: Request, res: Response) {
  try {
    const seriesRepo = AppDataSource.getRepository(TeachingSeries);
    const series = await seriesRepo.findOne({ where: { id: req.params.id } });
    if (!series) return res.status(404).json({ success: false, message: "Series not found." });
    
    seriesRepo.merge(series, req.body);
    await seriesRepo.save(series);
    return res.status(200).json({ success: true, series });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update series.", error: getErrorMessage(error) });
  }
}

export async function toggleSeriesPublish(req: Request, res: Response) {
  try {
    const { is_published } = req.body;
    if (typeof is_published !== "boolean") {
      return res.status(400).json({ success: false, message: "is_published must be a boolean." });
    }
    const seriesRepo = AppDataSource.getRepository(TeachingSeries);
    const series = await seriesRepo.findOne({ where: { id: req.params.id } });
    if (!series) return res.status(404).json({ success: false, message: "Series not found." });
    
    series.is_published = is_published;
    await seriesRepo.save(series);
    return res.status(200).json({ success: true, series });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update series.", error: getErrorMessage(error) });
  }
}

export async function deleteSeries(req: Request, res: Response) {
  try {
    const seriesRepo = AppDataSource.getRepository(TeachingSeries);
    const series = await seriesRepo.findOne({ where: { id: req.params.id } });
    if (!series) return res.status(404).json({ success: false, message: "Series not found." });
    
    await seriesRepo.remove(series);
    return res.status(200).json({ success: true, message: "Series deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete series.", error: getErrorMessage(error) });
  }
}
