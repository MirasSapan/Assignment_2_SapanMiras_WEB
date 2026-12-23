// In-memory storage. Restarting the server clears all profiles.
const profiles = [];
let nextId = 1;

function findById(id) {
  return profiles.find(profile => profile.id === id);
}

function create(fields) {
  const profile = { id: nextId++, ...fields, skills: [] };
  profiles.push(profile);
  return profile;
}

function update(profile, fields) {
  Object.assign(profile, fields);
  return profile;
}

function remove(profile) {
  profiles.splice(profiles.indexOf(profile), 1);
}

module.exports = { findAll: () => profiles, findById, create, update, remove };
