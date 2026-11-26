// Run with: node seed.js (or: npm run seed)
// Populates recipeBoxDB.recipes with sample data that is deliberately
// different from both the Prac 4 slides and the 3.2P static array.
// Safe to re-run: it clears the recipes collection first.
const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/recipeBoxDB');

mongoose.connection.on('connected', () => {
    console.log('Connected to MongoDB!');
});

const RecipeSchema = new mongoose.Schema({
    name: String,
    cuisine: String,
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"] },
    prepTimeMinutes: Number,
    servings: Number,
    ingredients: [String],
    image: String,
    chefNotes: String,
});

const Recipe = mongoose.model('Recipe', RecipeSchema);

const recipeList = [
    {
        name: "Gulab Jamun",
        cuisine: "Indian",
        difficulty: "Medium",
        prepTimeMinutes: 60,
        servings: 6,
        ingredients: ["milk powder", "flour", "ghee", "milk", "sugar", "cardamom", "rose water"],
        image: "images/gulab-jamun.jpeg",
        chefNotes: "Knead the dough just enough to bind it - overworking makes the jamuns dense instead of soft."
    },
    {
        name: "Tonkotsu Ramen",
        cuisine: "Japanese",
        difficulty: "Hard",
        prepTimeMinutes: 480,
        servings: 2,
        ingredients: ["pork bones", "ramen noodles", "soft-boiled egg", "nori", "scallions", "chashu pork"],
        image: "images/ramen.jpeg",
        chefNotes: "The broth needs a long, slow simmer to go cloudy and rich — don't rush it."
    },
    {
        name: "Ravioli",
        cuisine: "Italian",
        difficulty: "Hard",
        prepTimeMinutes: 90,
        servings: 4,
        ingredients: ["flour", "eggs", "ricotta", "spinach", "parmesan", "nutmeg", "butter", "sage"],
        image: "images/ravioli.jpeg",
        chefNotes: "Seal the edges firmly and press out any trapped air, or the ravioli will burst while boiling."
    },
    {
        name: "Tiramisu",
        cuisine: "Italian",
        difficulty: "Easy",
        prepTimeMinutes: 30,
        servings: 6,
        ingredients: ["ladyfingers", "mascarpone", "espresso", "eggs", "sugar", "cocoa powder"],
        image: "images/tiramisu.jpeg",
        chefNotes: "Let it chill for at least 4 hours - overnight is best, so the flavours set properly."
    }
];

async function seed() {
    try {
        await Recipe.deleteMany({});
        await Recipe.insertMany(recipeList);
        console.log("Sample recipes saved!");
    } catch (err) {
        console.error("Error seeding database:", err);
    } finally {
        mongoose.connection.close();
    }
}

mongoose.connection.once('open', seed);