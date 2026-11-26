var express = require("express")
var app = express()
app.use(express.static(__dirname + '/public'))
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const mongoose = require('mongoose');

var port = process.env.PORT || 3000;

// 1. Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/recipeBoxDB');

mongoose.connection.on('connected', () => {
    console.log('Connected to MongoDB!');
});

mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
});

// 2. Schemas and models
// Recipe fields are deliberately different from the Prac 4 example
// (name/cuisine/difficulty/prepTimeMinutes/servings/ingredients/chefNotes
// instead of title/image/link/description).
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

// A second collection: "migrating a function to the server" — the
// Suggest-a-Recipe modal used to just console.log()/alert() client-side.
// It now really persists to the database.
const SuggestionSchema = new mongoose.Schema({
    firstName: String,
    recipeName: String,
    email: String,
    submittedAt: { type: Date, default: Date.now },
});

const Suggestion = mongoose.model('Suggestion', SuggestionSchema);

// 3. REST API routes

// Recipes — read from MongoDB instead of a static array
app.get("/api/recipes", async (req, res) => {
    try {
        const recipes = await Recipe.find({});
        res.json({ statusCode: 200, data: recipes, message: "Success" });
    } catch (err) {
        res.status(500).json({ statusCode: 500, message: "Error fetching recipes" });
    }
});

app.get("/api/recipes/:id", async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) {
            return res.status(404).json({ error: "Recipe not found" });
        }
        res.json(recipe);
    } catch (err) {
        res.status(500).json({ statusCode: 500, message: "Error fetching recipe" });
    }
});

// Optional filter, to make use of the new "cuisine" field
app.get("/api/recipes/cuisine/:cuisine", async (req, res) => {
    try {
        const recipes = await Recipe.find({ cuisine: new RegExp(`^${req.params.cuisine}$`, "i") });
        res.json({ statusCode: 200, data: recipes, message: "Success" });
    } catch (err) {
        res.status(500).json({ statusCode: 500, message: "Error fetching recipes" });
    }
});

// Suggestions — this is the function that moved client -> server.
// The modal form now POSTs here instead of only logging to the console.
app.post("/api/suggestions", async (req, res) => {
    try {
        const { first_name, recipe_name, email } = req.body;
        const suggestion = new Suggestion({
            firstName: first_name,
            recipeName: recipe_name,
            email: email,
        });
        const saved = await suggestion.save();
        res.status(201).json({ statusCode: 201, data: saved, message: "Suggestion saved" });
    } catch (err) {
        res.status(500).json({ statusCode: 500, message: "Error saving suggestion" });
    }
});

// 4. Start server
app.listen(port, () => {
    console.log("App listening to: " + port)
    console.log("Try: http://localhost:" + port + "/api/recipes")
})
