const express = require("express");
const mongoose = require("mongoose");
const shortid = require("shortid");

const app = express();
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/urlshort");

const UrlSchema = new mongoose.Schema({
    longUrl: String,
    shortId: String,
    clicks: { type: Number, default: 0 }
});

const Url = mongoose.model("Url", UrlSchema);
//user request bejta hai
app.post("/shortUrl", async (req, res) => {
    const { longUrl } = req.body;
    const shortId = shortid.generate();
    const newUrl = new Url({ longUrl, shortId });
    await newUrl.save();

    res.json({
        shortUrl: `http://localhost:3000/${shortId}`
    });
});

app.get("/:shortId", async (req, res) => {
    const url = await Url.findOne({ shortId: req.params.shortId });

    if (!url) return res.status(404).send("Not found");

    url.clicks++;
    await url.save();

    res.redirect(url.longUrl);
});

app.patch("/:shortId", async (req, res) => {
    const { longUrl, clicks } = req.body;

    const updated = await Url.findOneAndUpdate(
        { shortId: req.params.shortId },
        { longUrl, clicks },
        { new: true }   
    );

    res.json(updated);
});

app.listen(3000, () => {
    console.log(" apka Server run kar raha port 3000 par");
});