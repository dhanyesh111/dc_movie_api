import express from "express"

const createMovie = async (req:express.Request, res:express.Response) => {
    return res.send("create movie")
}
const updateMovie = async (req:express.Request, res:express.Response) => {
    return res.send("update movie")
}
const deleteMovie = async (req:express.Request, res:express.Response) => {
    return res.send("delete movie")
}
const getMovie = async (req:express.Request, res:express.Response) => {
    return res.send("get movie")
}
const getMovies = async (req:express.Request, res:express.Response) => {
    return res.send("get movies")
}
export {
    createMovie,
    updateMovie,
    deleteMovie,
    getMovie,
    getMovies
}