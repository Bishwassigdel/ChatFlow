const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const conversationController = require('../controllers/conversation.controller');
const {
  createConversationSchema,
  updateConversationSchema,
  conversationIdSchema,
  sendMessageSchema,
  editMessageSchema,
  reactionSchema,
  createFolderSchema,
  listConversationsSchema,
} = require('../validators/conversation.validator');

const router = express.Router();

router.use(protect);

router.get('/folders', asyncHandler(conversationController.listFolders));
router.post('/folders', validate(createFolderSchema), asyncHandler(conversationController.createFolder));

router.get('/', validate(listConversationsSchema), asyncHandler(conversationController.list));
router.post('/', validate(createConversationSchema), asyncHandler(conversationController.create));
router.get('/:id', validate(conversationIdSchema), asyncHandler(conversationController.getOne));
router.patch('/:id', validate(updateConversationSchema), asyncHandler(conversationController.update));
router.delete('/:id', validate(conversationIdSchema), asyncHandler(conversationController.remove));
router.patch('/:id/folder', validate(conversationIdSchema), asyncHandler(conversationController.moveToFolder));

router.post('/:id/messages', validate(sendMessageSchema), asyncHandler(conversationController.sendMessage));
router.patch('/:id/messages/:messageId', validate(editMessageSchema), asyncHandler(conversationController.editMessage));
router.post('/:id/messages/:messageId/reactions', validate(reactionSchema), asyncHandler(conversationController.react));

module.exports = router;
