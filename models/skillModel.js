let nextId = 1;

function findById(profile, id) {
  return profile.skills.find(skill => skill.id === id);
}

function create(profile, fields) {
  const skill = { id: nextId++, ...fields };
  profile.skills.push(skill);
  return skill;
}

function update(skill, fields) {
  Object.assign(skill, fields);
  return skill;
}

function remove(profile, skill) {
  profile.skills.splice(profile.skills.indexOf(skill), 1);
}

module.exports = { findById, create, update, remove };
