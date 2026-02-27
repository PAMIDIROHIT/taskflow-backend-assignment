const { body } = require('express-validator');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');

// @desc    Get all tasks (user sees own, admin sees all)
// @route   GET /api/v1/tasks
// @access  Private
const getTasks = async (req, res, next) => {
    try {
        let query = {};

        // Regular users only see their own tasks
        if (req.user.role !== 'admin') {
            query.user = req.user.id;
        }

        // Filtering by status and priority
        if (req.query.status) {
            query.status = req.query.status;
        }
        if (req.query.priority) {
            query.priority = req.query.priority;
        }

        // Pagination
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;

        const tasks = await Task.find(query)
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Task.countDocuments(query);

        res.status(200).json({
            success: true,
            count: tasks.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: { tasks },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
const getTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id).populate('user', 'name email');

        if (!task) {
            return next(new ApiError(404, 'Task not found'));
        }

        // Regular users can only see their own tasks
        if (req.user.role !== 'admin' && task.user._id.toString() !== req.user.id) {
            return next(new ApiError(403, 'Not authorized to access this task'));
        }

        res.status(200).json({
            success: true,
            data: { task },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a task
// @route   POST /api/v1/tasks
// @access  Private
const createTask = async (req, res, next) => {
    try {
        req.body.user = req.user.id;

        const task = await Task.create(req.body);
        const populated = await task.populate('user', 'name email');

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: { task: populated },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update a task
// @route   PUT /api/v1/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            return next(new ApiError(404, 'Task not found'));
        }

        // Only owner or admin can update
        if (req.user.role !== 'admin' && task.user.toString() !== req.user.id) {
            return next(new ApiError(403, 'Not authorized to update this task'));
        }

        // Prevent changing the user field
        delete req.body.user;

        task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).populate('user', 'name email');

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: { task },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return next(new ApiError(404, 'Task not found'));
        }

        // Only owner or admin can delete
        if (req.user.role !== 'admin' && task.user.toString() !== req.user.id) {
            return next(new ApiError(403, 'Not authorized to delete this task'));
        }

        await Task.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
            data: {},
        });
    } catch (error) {
        next(error);
    }
};

// Validation rules
const createTaskValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
    body('status')
        .optional()
        .isIn(['pending', 'in-progress', 'completed']).withMessage('Status must be pending, in-progress, or completed'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
];

const updateTaskValidation = [
    body('title')
        .optional()
        .trim()
        .isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
    body('status')
        .optional()
        .isIn(['pending', 'in-progress', 'completed']).withMessage('Status must be pending, in-progress, or completed'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
];

module.exports = {
    getTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask,
    createTaskValidation,
    updateTaskValidation,
};
