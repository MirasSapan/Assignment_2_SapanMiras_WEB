const profiles = require('../models/profileModel');
const { parseId } = require('../middleware/validate');

function load(req, res, next, value) {
  const id = parseId(value);
  if (!id) return res.status(400).json({ error: 'Invalid profile ID' });
  req.profile = profiles.findById(id);
  if (!req.profile) return res.status(404).json({ error: 'Profile not found' });
  next();
}

function list(req, res) {
  res.json(profiles.findAll());
}

function get(req, res) {
  res.json(req.profile);
}

function create(req, res) {
  res.status(201).json(profiles.create(req.fields));
}

function update(req, res) {
  res.json(profiles.update(req.profile, req.fields));
}

function remove(req, res) {
  profiles.remove(req.profile);
  res.json({ message: 'Profile deleted' });
}

module.exports = { load, list, get, create, update, remove };
