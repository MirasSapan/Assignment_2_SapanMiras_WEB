const skills = require('../models/skillModel');
const { parseId } = require('../middleware/validate');

function load(req, res, next, value) {
  const id = parseId(value);
  if (!id) return res.status(400).json({ error: 'Invalid skill ID' });
  req.skill = skills.findById(req.profile, id);
  if (!req.skill) return res.status(404).json({ error: 'Skill not found' });
  next();
}

function list(req, res) {
  res.json(req.profile.skills);
}

function get(req, res) {
  res.json(req.skill);
}

function create(req, res) {
  res.status(201).json(skills.create(req.profile, req.fields));
}

function update(req, res) {
  res.json(skills.update(req.skill, req.fields));
}

function remove(req, res) {
  skills.remove(req.profile, req.skill);
  res.json({ message: 'Skill deleted' });
}

module.exports = { load, list, get, create, update, remove };
