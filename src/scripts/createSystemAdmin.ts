require("dotenv").config();
const bcrypt = require("bcrypt");
import { AppDataSource } from "../config/database";
import { Admin } from "../entities/Admin.entity";

// Function to create an initial admin account
export async function createInitialAdmin() {
  try {
    const adminRepo = AppDataSource.getRepository(Admin);
    const foundAdmin = await adminRepo.findOne({ 
      where: { email: process.env.AdminEmail! } 
    });

    if (!foundAdmin) {
      const password = process.env.AdminPassword; // Set an initial password
      const hashedPassword = await bcrypt.hash(password, 10);

      const newAdmin = adminRepo.create({
        first_name: process.env.AdminFirstName!,    // Set the first name
        middle_name: process.env.AdminMiddleName,   // Set the middle name
        email: process.env.AdminEmail!,
        password: hashedPassword,
        role: "superAdmin", // Assign the admin role
        status: "active",
      });

      await adminRepo.save(newAdmin);
      console.log("Initial admin account created.");
    } else {
      console.log("Initial admin account already exists.");
    }
  } catch (error) {
    console.error("Error creating initial admin account:", error);
  }
}
