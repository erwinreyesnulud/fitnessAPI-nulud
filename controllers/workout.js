const Workout = require("../models/Workout");
const { errorHandler } = require("../auth");

module.exports.addWorkout = async (req, res) => {
  try {
    const { name, duration } = req.body;

    if (!name || !duration) {
      return res.status(400).json({
        success: false,
        message: "Both 'name' and 'duration' fields are required."
      });
    }

    if (!req.user || (!req.user.userId && !req.user.id)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Missing or invalid user information."
      });
    }

    const userId = req.user.userId || req.user.id;

    const existing = await Workout.findOne({ userId, name });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Workout with this name already exists for the user."
      });
    }

    const newWorkout = new Workout({
      userId,
      name,
      duration
    });

    const saved = await newWorkout.save();

    return res.status(201).json({
      success: true,
      message: "Workout added successfully.",
      workout: saved
    });
  } catch (error) {
    const err = error;
    res.status(err.status || 500).json({
      error: {
        message: err.message || "Server error",
        errorCode: err.code || "SERVER_ERROR",
        details: err.details || null
      }
    });
  }
};


module.exports.getMyWorkouts = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    const workouts = await Workout.find({ userId }).sort({ dateAdded: -1 });

    return res.status(200).json({ workouts });
  } catch (error) {
    errorHandler(error, req, res);
  }
};

module.exports.updateWorkout = async (req, res) => {
  try {
    const { name, duration } = req.body;

    if (!name && !duration) {
      return res.status(400).json({
        message: "Provide at least one field to update: 'name' or 'duration'"
      });
    }

    const updates = {};
    if (name) updates.name = name;
    if (duration) updates.duration = duration;

    const userId = req.user.userId || req.user.id;

    const updatedWorkout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedWorkout) {
      return res.status(404).json({
        message: "Workout not found or unauthorized"
      });
    }

    return res.status(200).json(updatedWorkout);
  } catch (error) {
    errorHandler(error, req, res);
  }
};


module.exports.deleteWorkout = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    const deleted = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId
    });

    if (!deleted) {
      return res.status(404).json({
        message: "Workout not found"
      });
    }

    return res.status(200).json({
      message: "Workout deleted successfully",      
    });
  } catch (error) {
    errorHandler(error, req, res);
  }
};


module.exports.completeWorkoutStatus = async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;

    const updatedWorkout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: { status: "completed" } },
      { new: true, runValidators: true }
    );

    if (!updatedWorkout) {
      return res.status(404).json({
        message: "Workout not found or you're not authorized to update it"
      });
    }

    return res.status(200).json({
      message: "Workout status updated successfully",
      updatedWorkout
    });
  } catch (error) {
    errorHandler(error, req, res);
  }
};



