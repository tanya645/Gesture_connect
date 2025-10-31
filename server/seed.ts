// Seed initial communication templates
import { db } from "./db";
import { templates } from "@shared/schema";

const defaultTemplates = [
  // Needs
  { emoji: "🍎", label: "I'm hungry", category: "needs", sortOrder: 1 },
  { emoji: "💧", label: "I'm thirsty", category: "needs", sortOrder: 2 },
  { emoji: "😴", label: "I'm tired", category: "needs", sortOrder: 3 },
  { emoji: "🚽", label: "I need the bathroom", category: "needs", sortOrder: 4 },
  { emoji: "🤕", label: "I don't feel well", category: "needs", sortOrder: 5 },
  { emoji: "❤️", label: "I need a hug", category: "needs", sortOrder: 6 },

  // Actions
  { emoji: "🎮", label: "I want to play", category: "actions", sortOrder: 10 },
  { emoji: "📚", label: "I want to read", category: "actions", sortOrder: 11 },
  { emoji: "🎵", label: "I want music", category: "actions", sortOrder: 12 },
  { emoji: "📺", label: "I want to watch TV", category: "actions", sortOrder: 13 },
  { emoji: "🏠", label: "I want to go home", category: "actions", sortOrder: 14 },
  { emoji: "🚶", label: "I want to go outside", category: "actions", sortOrder: 15 },

  // Emotions
  { emoji: "😊", label: "I'm happy", category: "emotions", sortOrder: 20 },
  { emoji: "😢", label: "I'm sad", category: "emotions", sortOrder: 21 },
  { emoji: "😠", label: "I'm angry", category: "emotions", sortOrder: 22 },
  { emoji: "😰", label: "I'm scared", category: "emotions", sortOrder: 23 },
  { emoji: "😕", label: "I'm confused", category: "emotions", sortOrder: 24 },
  { emoji: "🥰", label: "I love you", category: "emotions", sortOrder: 25 },

  // Responses
  { emoji: "👍", label: "Yes", category: "responses", sortOrder: 30 },
  { emoji: "👎", label: "No", category: "responses", sortOrder: 31 },
  { emoji: "👋", label: "Hello", category: "responses", sortOrder: 32 },
  { emoji: "👋", label: "Goodbye", category: "responses", sortOrder: 33 },
  { emoji: "🙏", label: "Please", category: "responses", sortOrder: 34 },
  { emoji: "🙏", label: "Thank you", category: "responses", sortOrder: 35 },
  { emoji: "🆘", label: "Help me", category: "responses", sortOrder: 36 },
];

export async function seedTemplates() {
  try {
    console.log("Seeding templates...");
    
    // Check if templates already exist
    const existing = await db.select().from(templates);
    if (existing.length > 0) {
      console.log("Templates already seeded, skipping...");
      return;
    }

    await db.insert(templates).values(defaultTemplates);
    console.log(`Seeded ${defaultTemplates.length} templates successfully!`);
  } catch (error) {
    console.error("Error seeding templates:", error);
  }
}
