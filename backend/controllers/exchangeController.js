import asyncHandler from 'express-async-handler';
import ExchangeRequest from '../models/ExchangeRequest.js';

// @desc    Create new exchange request
// @route   POST /api/exchange
// @access  Private
const createExchangeRequest = asyncHandler(async (req, res) => {
  const { receiverId, skillOfferedId, skillRequestedId, message, scheduledAt } = req.body;

  if (receiverId === req.user._id.toString()) {
    res.status(400);
    throw new Error('Cannot send request to yourself');
  }

  // Check if duplicate request exists (Pending or Accepted)
  const existingRequest = await ExchangeRequest.findOne({
    requester: req.user._id,
    receiver: receiverId,
    skillOffered: skillOfferedId,
    skillRequested: skillRequestedId,
    status: { $in: ['pending', 'accepted'] }
  });

  if (existingRequest) {
    res.status(400);
    throw new Error('An active request for this exchange already exists');
  }

  const exchangeRequest = new ExchangeRequest({
    requester: req.user._id,
    receiver: receiverId,
    skillOffered: skillOfferedId,
    skillRequested: skillRequestedId,
    message,
    scheduledAt
  });

  const createdRequest = await exchangeRequest.save();

  res.status(201).json(createdRequest);
});

// @desc    Get logged in user requests (sent & received)
// @route   GET /api/exchange/my
// @access  Private
const getMyRequests = asyncHandler(async (req, res) => {
  const sentRequests = await ExchangeRequest.find({ requester: req.user._id })
    .populate('receiver', 'name profileImage')
    .populate('skillOffered skillRequested', 'name category');

  const receivedRequests = await ExchangeRequest.find({ receiver: req.user._id })
    .populate('requester', 'name profileImage')
    .populate('skillOffered skillRequested', 'name category');

  res.json({
    sent: sentRequests,
    received: receivedRequests
  });
});

// @desc    Update request status to accepted
// @route   PUT /api/exchange/:id/accept
// @access  Private
const acceptRequest = asyncHandler(async (req, res) => {
  const request = await ExchangeRequest.findById(req.params.id);

  if (request) {
    // Only receiver can accept
    if (request.receiver.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to accept this request');
    }

    request.status = 'accepted';
    const updatedRequest = await request.save();
    res.json(updatedRequest);
  } else {
    res.status(404);
    throw new Error('Request not found');
  }
});

// @desc    Update request status to rejected
// @route   PUT /api/exchange/:id/reject
// @access  Private
const rejectRequest = asyncHandler(async (req, res) => {
  const request = await ExchangeRequest.findById(req.params.id);

  if (request) {
    if (request.receiver.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to reject this request');
    }

    request.status = 'rejected';
    const updatedRequest = await request.save();
    res.json(updatedRequest);
  } else {
    res.status(404);
    throw new Error('Request not found');
  }
});

// @desc    Update request with a schedule date/time
// @route   PUT /api/exchange/:id/schedule
// @access  Private
const scheduleRequest = asyncHandler(async (req, res) => {
  const request = await ExchangeRequest.findById(req.params.id);

  if (request) {
    if (request.requester.toString() !== req.user._id.toString() && request.receiver.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to schedule this request');
    }

    if (req.body.scheduledAt) {
       request.scheduledAt = req.body.scheduledAt;
    }

    const updatedRequest = await request.save();
    res.json(updatedRequest);
  } else {
    res.status(404);
    throw new Error('Request not found');
  }
});

export { createExchangeRequest, getMyRequests, acceptRequest, rejectRequest, scheduleRequest };
