const Review = require('../models/Review');
const Joi = require('joi');

// Schema de validação para review
const reviewSchema = Joi.object({
  productService: Joi.string().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().min(10).required()
});

exports.createReview = async (req, res) => {
  try {
    const { error } = reviewSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { productService, rating, comment } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const review = new Review({
      user: req.user._id,
      productService,
      rating,
      comment,
      image
    });

    await review.save();
    await review.populate('user', 'username');

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar review.' });
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().populate('user', 'username').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar reviews.' });
  }
};

exports.getReviewById = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).populate('user', 'username');
    if (!review) return res.status(404).json({ error: 'Review não encontrada.' });
    res.json(review);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar review.' });
  }
};

exports.updateReview = async (req, res) => {
  try {
    const { error } = reviewSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body, image: req.file ? `/uploads/${req.file.filename}` : undefined },
      { new: true, runValidators: true }
    ).populate('user', 'username');

    if (!review) return res.status(404).json({ error: 'Review não encontrada ou não autorizada.' });
    res.json(review);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar review.' });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!review) return res.status(404).json({ error: 'Review não encontrada ou não autorizada.' });
    res.json({ message: 'Review deletada com sucesso.' });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao deletar review.' });
  }
};