import mongoose, {Schema, model} from "mongoose";
import dotenv from "dotenv";

dotenv.config({path: './.env'});

mongoose.connect(process.env.MONGODB_URI as string);

const User = new Schema({
    username: {type: String, required: true, unique: true},
    password: {type: String, required: true},
});

const Tag = new Schema({
    title: {type: String, required: true, unique: true},
})

const Link = new Schema({
    hash: {type: String, required: true},
    userId: {type: Schema.Types.ObjectId, ref: "User", required: true, unique: true},
})

const contentType = ["twitter", "youtube", "link"];
const Content = new Schema({
    link: {type: String, required: true},
    type: {type: String, enum: contentType, required: true},
    title: {type: String, required: true},
    tags: [{type: Schema.Types.ObjectId, ref: "Tag"}],
    userId: {type: Schema.Types.ObjectId, ref: "User", required: true},
})

export const UserModel = model("User", User);
export const TagModel = model("Tag", Tag);
export const LinkModel = model("Link", Link);
export const ContentModel = model("Content", Content);