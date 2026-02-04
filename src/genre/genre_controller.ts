import type { Request, Response, NextFunction } from "express";
import { Genre } from "./genre_model.ts";
import { Types } from "mongoose";
import { Category } from "./genre_model.ts";
import { tr } from "zod/locales";

const createGenre = async (request: Request, response: Response) => {
  try {
    const { imdb_id:imdbId, name, image, description, is_sub_genre:isSubGenre} = request.body;

    const existingGenre = await Genre.findOne({ name });
    if (existingGenre) {
      return response.status(409).json({
        message: "Genre with this name already exists",
      });
    }
    
    
    
    
    const genre = new Genre({
      imdb_id:imdbId,
      name:name,
      image:image,
      description:description,
      is_sub_genre:isSubGenre

    
    });

    await genre.save();

    return response.status(201).json({
      message: "Genre created successfully",
      data: genre,
    });
  } catch (error) {
  
    return response.status(500).json({
      message: "Failed to create genre",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const getAllGenres = async (request: Request, response: Response) => {
  try {
    const page = parseInt(request.query.page as string) || 1;
    const limit = parseInt(request.query.limit as string) || 10;
    const skip = (page - 1) * limit;    
 
    const totalGenres = await Genre.countDocuments();   
    const genres = await Genre.find()
     
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }); 
    
    
    const totalPages = Math.ceil(totalGenres / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return response.status(200).json({
      message: "Genres retrieved successfully",
      data: genres,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalGenres,
        itemsPerPage: limit,
        hasNextPage,
        hasPrevPage,
      },
    });
  } catch (error) {
    console.error("Error retrieving genres:", error);
    return response.status(500).json({
        message: "Failed to retrieve genres",
        error: error instanceof Error ? error.message : "Unknown error",
    });
    }
};

const getGenre = async (request: Request, response: Response) => {
  try {

    const { id } = request.params;
    if(!id){
      getAllGenres(request, response);
      return;
    }
    const genre = await Genre.findById(id).populate('sub_genres');
    if (!genre) {
      return response.status(404).json({
        message: "Genre not found",
      });
    }
    return response.status(200).json({
      message: "Genre retrieved successfully",
      data: genre,
    });
  } catch (error) {
    console.error("Error retrieving genre:", error);
    return response.status(500).json({
      message: "Failed to retrieve genre",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const updateGenre = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const { imdb_id, name, image, description, sub_genres: subGenres } = request.body;

    // Check if genre exists
    const existingGenre = await Genre.findById(id);
    if (!existingGenre) {
      return response.status(404).json({
        message: "Genre not found",
      });
    }

    // Check for duplicate imdb_id if it's being updated
    if (imdb_id && imdb_id !== existingGenre.imdb_id) {
      const duplicateGenre = await Genre.findOne({ imdb_id });
      if (duplicateGenre) {
        return response.status(409).json({
          message: "Genre with this IMDB ID already exists",
        });
      }
    }

   

    // Prepare update data
    const updateData: any = {};
    if (imdb_id) updateData.imdb_id = imdb_id;
    if (name) updateData.name = name;
    if (image !== undefined) updateData.image = image;
    if (description !== undefined) updateData.description = description;
  

    // Update the genre
    const genre = await Genre.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('sub_genres');

    return response.status(200).json({
      message: "Genre updated successfully",
      data: genre,
    });
  } catch (error) {
    console.error("Error updating genre:", error);
    return response.status(500).json({
      message: "Failed to update genre",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const deleteGenre = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const genre = await Genre.findByIdAndDelete(id);
    if (!genre) {
      return response.status(404).json({
        message: "Genre not found",
      });
    }
    return response.status(200).json({
      message: "Genre deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting genre:", error);
    return response.status(500).json({
      message: "Failed to delete genre",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

const createCategory = async (request: Request, response: Response) => {
     const genreIds: Types.ObjectId[] = [];
     let subGenresList: Types.ObjectId[][] = [];
  try {
    const { name, genre: genres } = request.body;

    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return response.status(409).json({
        message: "Category with this name already exists",
      });
    }

   

    for (const genreData of genres) {

      const genre = new Genre({
        imdb_id: genreData.imdb_id,
        name: genreData.name,
        image: genreData.image,
        description: genreData.description,
        sub_genres: subGenresList,
      });

      await genre.save();
      genreIds.push(genre._id);
    }

    const category = new Category({
      name,
      genre: genreIds,
    });

    await category.save();

    return response.status(201).json({
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
     await  Genre.deleteMany({ _id: { $in: genreIds.map((subgenreId: any) => subgenreId) } }).catch((err) => {
      console.error("Error cleaning up genres after category creation failure:", err);
    });
 
    console.error("Error creating category:", error);
    return response.status(500).json({
      message: "Failed to create category",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
const deleteCategory = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      return response.status(404).json({
        message: "Category not found",
      });
    }
    return response.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting category:", error);
    return response.status(500).json({
      message: "Failed to delete category",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}   

const updateCategory = async (request: Request, response: Response) => {
    try {
    const { id } = request.params;
    const { name, genre: genres } = request.body;

    // Check if category exists
    const existingCategory = await Category.findById(id);
    if (!existingCategory) {
      return response.status(404).json({
        message: "Category not found",
      });
    }

  
    if (name && name !== existingCategory.name) {
      const duplicateCategory = await Category.findOne({ name });
      if (duplicateCategory) {
        return response.status(409).json({
          message: "Category with this name already exists",
        });
      }
    }


    const updateData: any = {};
    if (name) updateData.name = name;
    if (genres) updateData.genre = genres;

    const category = await Category.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    return response.status(200).json({
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error updating category:", error);
    return response.status(500).json({
      message: "Failed to update category",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const getCategory = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const category = await Category.findById(id).populate({ path: 'genre'});
    if (!category) {
      return response.status(404).json({
        message: "Category not found",
      });
    }
    return response.status(200).json({
      message: "Category retrieved successfully",
      data: category,
    });
  } catch (error) {
    console.error("Error retrieving category:", error);
    return response.status(500).json({
      message: "Failed to retrieve category",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const getAllCategories = async (request: Request, response: Response) => {
  try {

    const page = parseInt(request.query.page as string) || 1;
    const limit = parseInt(request.query.limit as string) || 10;
    const skip = (page - 1) * limit;    
    const totalCategories = await Category.countDocuments();
    const categories = await Category.find().skip(skip).limit(limit).populate({ path: 'genre'}).skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }); 
    
    
    const totalPages = Math.ceil(totalCategories / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return response.status(200).json({
      message: "Categories retrieved successfully",
      data: categories,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalCategories,
        itemsPerPage: limit,
        hasNextPage,
        hasPrevPage,
      },
    });
   
  } catch (error) {
    console.error("Error retrieving categories:", error);
    return response.status(500).json({
      message: "Failed to retrieve categories",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
 





export { createGenre, getGenre, updateGenre, deleteGenre,createCategory,getAllGenres,deleteCategory, updateCategory, getCategory    ,getAllCategories, }; 