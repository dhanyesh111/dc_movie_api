import type { Request, Response, NextFunction } from "express";
import { Genre, SubGenre } from "./genre_model.ts";
import { Types } from "mongoose";
import { Category } from "./genre_model.ts";
import { tr } from "zod/locales";

const createGenre = async (request: Request, response: Response) => {
     let subGenresList: Types.ObjectId[] = [];
  try {
    const { imdb_id:imdbId, name, image, description, sub_genres:subGenres} = request.body;

    const existingGenre = await Genre.findOne({ name });
    if (existingGenre) {
      return response.status(409).json({
        message: "Genre with this name already exists",
      });
    }
    
    if (subGenres && subGenres.length > 0) {
      const subGenreDocs = subGenres.map((subGenre: any) => ({
        imdb_id: subGenre.imdb_id,
        name: subGenre.name,
        image: subGenre.image,
        description: subGenre.description,
      }));
      
      const createdSubGenres = await SubGenre.insertMany(subGenreDocs);
      subGenresList = createdSubGenres.map((sg) => sg._id);
    }
    
    const genre = new Genre({
      imdb_id:imdbId,
      name:name,
      image:image,
      description:description,
      sub_genres: subGenresList,
    });

    await genre.save();

    return response.status(201).json({
      message: "Genre created successfully",
      data: genre,
    });
  } catch (error) {
   await  SubGenre.deleteMany({ _id: { $in: subGenresList.map((subgenreId: any) => subgenreId) } }).catch((err) => {
      console.error("Error cleaning up sub-genres after genre creation failure:", err);
    });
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
      .populate('sub_genres')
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

    let subGenresList: Types.ObjectId[] | undefined;

    // Handle sub-genres if provided
    if (subGenres) {
      // Delete old sub-genres associated with this genre
      if (existingGenre.sub_genres && existingGenre.sub_genres.length > 0) {
        await SubGenre.deleteMany({ _id: { $in: existingGenre.sub_genres } });
      }

      // Create new sub-genres
      if (subGenres.length > 0) {
        const subGenreDocs = subGenres.map((subGenre: any) => ({
          imdb_id: subGenre.imdb_id,
          name: subGenre.name,
          image: subGenre.image,
          description: subGenre.description,
        }));

        const createdSubGenres = await SubGenre.insertMany(subGenreDocs);
        subGenresList = createdSubGenres.map((sg) => sg._id);
      } else {
        subGenresList = [];
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (imdb_id) updateData.imdb_id = imdb_id;
    if (name) updateData.name = name;
    if (image !== undefined) updateData.image = image;
    if (description !== undefined) updateData.description = description;
    if (subGenresList !== undefined) updateData.sub_genres = subGenresList;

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
      let subGenresList: Types.ObjectId[] = [];

      if (genreData.sub_genres && genreData.sub_genres.length > 0) {
        const subGenreDocs = genreData.sub_genres.map((subGenre: any) => ({
          imdb_id: subGenre.imdb_id,
          name: subGenre.name,
          image: subGenre.image,
          description: subGenre.description,
        }));

        const createdSubGenres = await SubGenre.insertMany(subGenreDocs);
        subGenresList.push(...createdSubGenres.map((sg) => sg._id));
      }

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
    await SubGenre.deleteMany({ _id: { $in: subGenresList.flat().map((subgenreId: any) => subgenreId) } }).catch((err) => {
      console.error("Error cleaning up sub-genres after category creation failure:", err);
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
    const category = await Category.findById(id).populate({ path: 'genre', populate: { path: 'sub_genres' } });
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
    const categories = await Category.find().skip(skip).limit(limit).populate({ path: 'genre', populate: { path: 'sub_genres' } }).skip(skip)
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
 

const creatreSubGenre = async (request: Request, response: Response) => {
  try {
    const { imdb_id, name, image, description } = request.body;

    const existingSubGenre = await SubGenre.findOne({ name });
    if (existingSubGenre) {
      return response.status(409).json({
        message: "Sub-genre with this name already exists",
      });
    }

    const subGenre = new SubGenre({
      imdb_id,
      name,
      image,
      description,
    });

    await subGenre.save();

    return response.status(201).json({
      message: "Sub-genre created successfully",
      data: subGenre,
    });
  } catch (error) {
    return response.status(500).json({
      message: "Failed to create sub-genre",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const getAllSubGenres = async (request: Request, response: Response) => {
    try {   
        const page = parseInt(request.query.page as string) || 1;
    const limit = parseInt(request.query.limit as string) || 10;
    const skip = (page - 1) * limit;    
    const totalCategories = await Category.countDocuments();
    const subGenres = await SubGenre.find().skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }); 
    
    const totalPages = Math.ceil(totalCategories / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return response.status(200).json({
      message: "Sub-genres retrieved successfully",
      data: subGenres,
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
    console.error("Error retrieving sub-genres:", error);
    return response.status(500).json({
      message: "Failed to retrieve sub-genres",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

const deleteSubGenre = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const subGenre = await SubGenre.findByIdAndDelete(id);
    if (!subGenre) {
      return response.status(404).json({
        message: "Sub-genre not found",
      });
    }
    return response.status(200).json({
      message: "Sub-genre deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting sub-genre:", error);
    return response.status(500).json({
      message: "Failed to delete sub-genre",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}   

const updateSubGenre = async (request: Request, response: Response) => {
    try {
    const { id } = request.params;
    const { imdb_id, name, image, description } = request.body;

    // Check if sub-genre exists
    const existingSubGenre = await SubGenre.findById(id);
    if (!existingSubGenre) {
      return response.status(404).json({
        message: "Sub-genre not found",
      });
    }

  
    if (imdb_id && imdb_id !== existingSubGenre.imdb_id) {
      const duplicateSubGenre = await SubGenre.findOne({ imdb_id });
      if (duplicateSubGenre) {
        return response.status(409).json({
          message: "Sub-genre with this IMDB ID already exists",
        });
      }
    }

    existingSubGenre.imdb_id = imdb_id || existingSubGenre.imdb_id;
    existingSubGenre.name = name || existingSubGenre.name;
    existingSubGenre.image = image || existingSubGenre.image;
    existingSubGenre.description = description || existingSubGenre.description;
  
    await existingSubGenre.save();
  
    return response.status(200).json({
      message: "Sub-genre updated successfully",
      data: existingSubGenre,
    });
  } catch (error) {
    console.error("Error updating sub-genre:", error);
    return response.status(500).json({
      message: "Failed to update sub-genre",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const getSubGenre = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const subGenre = await SubGenre.findById(id);
    if (!subGenre) {
      return response.status(404).json({
        message: "Sub-genre not found",
      });
    }
    return response.status(200).json({
      message: "Sub-genre retrieved successfully",
      data: subGenre,
    });
  } catch (error) {
    console.error("Error retrieving sub-genre:", error);
    return response.status(500).json({
      message: "Failed to retrieve sub-genre",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

export { createGenre, getGenre, updateGenre, deleteGenre,createCategory,getAllGenres,deleteCategory, updateCategory, getCategory    ,getAllCategories,creatreSubGenre,getAllSubGenres,deleteSubGenre,updateSubGenre,getSubGenre }; 