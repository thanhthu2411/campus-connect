import { ObjectId } from 'mongodb';
import { getDatabase } from '../db/mongo.js';

function eventResponse(event, userId) {
  return {
    id: event._id.toString(),
    title: event.title,
    description: event.description,
    location: event.location,
    startsAt: event.startsAt,
    attendeesCount: event.attendees.length,
    joined: Boolean(userId && event.attendees.some((attendee) => attendee.toString() === userId)),
  };
}

function validEventId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

export async function listUpcoming(request, response) {
  const events = await getDatabase().collection('events').find({ startsAt: { $gt: new Date() } })
    .sort({ startsAt: 1 })
    .toArray();
  return response.json({ events: events.map((event) => eventResponse(event, request.userId)) });
}

export async function getEvent(request, response) {
  const eventId = validEventId(request.params.id);
  if (!eventId) return response.status(404).json({ error: 'Activity not found' });

  const event = await getDatabase().collection('events').findOne({ _id: eventId });
  if (!event) return response.status(404).json({ error: 'Activity not found' });

  return response.json({ event: eventResponse(event, request.userId) });
}

export async function joinEvent(request, response) {
  const eventId = validEventId(request.params.id);
  if (!eventId || !ObjectId.isValid(request.userId)) return response.status(404).json({ error: 'Activity not found' });

  const userId = new ObjectId(request.userId);
  const events = getDatabase().collection('events');
  const event = await events.findOne({ _id: eventId });
  if (!event) return response.status(404).json({ error: 'Activity not found' });
  if (event.startsAt <= new Date()) return response.status(400).json({ error: 'You cannot join a past activity' });
  if (event.attendees.some((attendee) => attendee.toString() === request.userId)) {
    return response.status(409).json({ error: 'You already joined this activity' });
  }

  await events.updateOne({ _id: eventId }, { $addToSet: { attendees: userId } });
  const updatedEvent = await events.findOne({ _id: eventId });
  return response.json({ event: eventResponse(updatedEvent, request.userId) });
}

export async function leaveEvent(request, response) {
  const eventId = validEventId(request.params.id);
  if (!eventId || !ObjectId.isValid(request.userId)) return response.status(404).json({ error: 'Activity not found' });

  const events = getDatabase().collection('events');
  const event = await events.findOne({ _id: eventId });
  if (!event) return response.status(404).json({ error: 'Activity not found' });

  await events.updateOne({ _id: eventId }, { $pull: { attendees: new ObjectId(request.userId) } });
  const updatedEvent = await events.findOne({ _id: eventId });
  return response.json({ event: eventResponse(updatedEvent, request.userId) });
}

export async function listMyEvents(request, response) {
  if (!ObjectId.isValid(request.userId)) return response.status(401).json({ error: 'Authentication required' });

  const events = await getDatabase().collection('events').find({
    attendees: new ObjectId(request.userId),
  }).sort({ startsAt: 1 }).toArray();

  return response.json({ events: events.map((event) => eventResponse(event, request.userId)) });
}
