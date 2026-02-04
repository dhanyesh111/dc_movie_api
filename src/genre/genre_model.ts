import e from "express";
import type {Image} from "../core/models/image.ts";
import { Document, model,Schema } from "mongoose";
export interface Genre extends Document{
    imdb_id:string,
    name: string,
    image: Image,
    description: string,
    similar_genres: string[],
    is_sub_genre?: boolean
}

interface Category extends Document{
    name: string,
    genre:Genre[]
}

const CategoryRecordSchema = new Schema<Category>({
    name:{type:String, required:true},
    genre:[{type:Schema.Types.ObjectId, ref:'Genre'}]
});

export const Category = model<Category>('Category', CategoryRecordSchema);

const genreRecordSchema = new Schema<Genre>({
  imdb_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  image: {
    url: { type: String, required: true },
    height: { type: Number, required: true },
    width: { type: Number, required: true },
  },
  description: { type: String, required: true },
  similar_genres: [{
    type: Schema.Types.ObjectId, ref: 'Genre'
  }],
    is_sub_genre: { type: Boolean, default: false }
}, {
  timestamps: true,
});



export const Genre = model<Genre>('Genre', genreRecordSchema);




 