const router = require('express').Router();
const profiles = require('../controllers/profileController');
const skills = require('../controllers/skillController');
const { validateProfile, validateSkill } = require('../middleware/validate');

router.param('id', profiles.load);
router.param('skillId', skills.load);

router.get('/', profiles.list);
router.post('/', validateProfile, profiles.create);
router.get('/:id', profiles.get);
router.put('/:id', validateProfile, profiles.update);
router.delete('/:id', profiles.remove);

router.get('/:id/skills', skills.list);
router.post('/:id/skills', validateSkill, skills.create);
router.get('/:id/skills/:skillId', skills.get);
router.put('/:id/skills/:skillId', validateSkill, skills.update);
router.delete('/:id/skills/:skillId', skills.remove);

module.exports = router;
