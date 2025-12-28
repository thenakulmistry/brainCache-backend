import express from "express";
import { z } from "zod";
import bycrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import cors from "cors";
import { middleware } from './middleware.js';
import { UserModel, ContentModel, LinkModel, TagModel } from "./db.js";
import { generateHash } from "./utils.js";

dotenv.config({ path: './.env' });

const app = express();
app.use(express.json());
app.use(cors());

app.get("/api/v1/healthcheck", (req, res) => {
    res.status(200).send("OK");
});

app.post("/api/v1/signup", signupHandler);
app.post("/api/v1/signin", signinHandler);
app.post("/api/v1/content", middleware, addContent);
app.get("/api/v1/content", middleware, getContent);
app.delete("/api/v1/content/:id", middleware, deleteContent);
app.post("/api/v1/brain/share", middleware, createLink);
app.get("/api/v1/brain/share/:link", accessSharedBrain);

const JWT_SECRET = process.env.JWT_SECRET as string;

const userSchema = z.object({
    username: z.string()
        .min(3, "Username must be at least 3 characters long")
        .max(10, "Username must be at most 10 characters long"),
    password: z.string()
        .min(3, "Password must be at least 3 characters long")
        .max(20, "Password must be at most 20 characters long"),
});

const contentSchema = z.object({
    link: z.url({ message: "Invalid URL format" }),
    type: z.enum(["twitter", "youtube", "link"]),
    title: z.string()
        .min(1, "Title cannot be empty")
        .max(100, "Title must be at most 100 characters long"),
});

async function signupHandler(req: express.Request, res: express.Response) {

    const { success, data } = userSchema.safeParse(req.body);

    if (!success) {
        res.status(411).json({ message: "Invalid input" });
        return;
    }

    try {
        const hashedPassword = await bycrypt.hash(data.password, 10);
        const user = await UserModel.create({
            username: data.username,
            password: hashedPassword,
        });
        res.status(201).send("User created successfully");
    } catch (e: any) {
        if (e.code === 11000)
            res.status(403).json({ message: "Username already exists" });
        else
            res.status(500).json({ message: "Internal server error" });
    }
}

async function signinHandler(req: express.Request, res: express.Response) {
    const { success, data, error } = userSchema.safeParse(req.body);
    if (!success) {
        res.status(411).json({ message: "Invalid input" });
        return;
    }
    try {
        const user = await UserModel.findOne({ username: data.username });
        if (!user) {
            res.status(403).json({ message: "Wrong username or password" });
            return;
        }

        const isPasswordValid = await bycrypt.compare(data.password, user.password);

        if (!isPasswordValid) {
            res.status(403).json({ message: "Wrong username or password" });
            return;
        }

        const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET);
        res.status(200).json({ token: token });
    } catch (e) {
        res.status(500).json({ message: "Internal server error" });
    }
}

async function addContent(req: express.Request, res: express.Response) {
    const { success, data, error } = contentSchema.safeParse(req.body);
    if (!success) {
        res.status(411).json({ message: error.issues[0]?.message });
        return;
    }
    try {
        const tagIds = [];
        // for(const tagTitle of data.tags){
        //     let tag = await TagModel.findOne({title: tagTitle});
        //     if(!tag)
        //         tag = await TagModel.create({title: tagTitle});
        //     tagIds.push(tag._id);
        // }

        const content = await ContentModel.create({
            link: data.link,
            type: data.type,
            title: data.title,
            tags: [],
            userId: req.userId as string,
        });
        res.status(201).json({ message: "Content added successfully", content: content });
    } catch (e) {
        res.status(500).json({ message: "Internal server error" });
    }
}

async function getContent(req: express.Request, res: express.Response) {
    try {
        const contents = await ContentModel.find({ userId: req.userId as string })
            .populate('tags', 'title -_id')
            .populate('userId', 'username');
        res.status(200).json({ contents: contents });
    } catch (e) {
        res.status(500).json({ message: "Internal server error" });
    }
}

async function deleteContent(req: express.Request, res: express.Response) {
    const contentId = req.params.id;
    try {
        const content = await ContentModel.findById(contentId);
        if (!content || content.userId.toString() !== (req as any).userId) {
            res.status(404).json({ message: "Content not found" });
            return;
        }
        await ContentModel.findByIdAndDelete(contentId);
        res.status(200).json({ message: "Content deleted successfully" });
    } catch (e) {
        res.status(500).json({ message: "Internal server error" });
    }
}

async function createLink(req: express.Request, res: express.Response) {
    const share = req.body.share;
    try {
        if (share) {
            const link = await LinkModel.findOne({ userId: req.userId as string });
            if (link) {
                res.status(200).json({ hash: link.hash });
                return;
            }
            await LinkModel.create({
                hash: generateHash(10),
                userId: req.userId as string,
            }).then((link) => {
                res.status(201).json({ hash: link.hash });
            })
        }
        else
            res.status(400).json({ message: "Bad Request" });
    } catch (e) {
        res.status(500).json({ message: "Internal server error" });
    }
}

async function accessSharedBrain(req: express.Request, res: express.Response) {
    const linkHash = req.params.link;
    if (!linkHash) {
        res.status(400).json({ message: "Bad Request" });
        return;
    }
    const link = await LinkModel.findOne({
        hash: linkHash
    })
    if (!link) {
        res.status(400).json({ message: "Bad Request" });
        return;
    }

    const user = await UserModel.findById(link.userId);
    const contents = await ContentModel.find({ userId: link.userId })
        .populate('tags', 'title -_id')
        .populate('userId', 'username');
    res.status(200).json({
        username: user?.username,
        contents: contents
    });
}
app.listen(3000);