const conversationService = require('../services/conversation.service');

const list = async (req, res) => {
  const result = await conversationService.listConversations(req.user._id, req.query);
  res.json({ success: true, ...result });
};

const getOne = async (req, res) => {
  const conversation = await conversationService.getConversation(req.user._id, req.params.id);
  res.json({ success: true, conversation });
};

const create = async (req, res) => {
  const conversation = await conversationService.createConversation(req.user._id, req.body);
  res.status(201).json({ success: true, conversation });
};

const update = async (req, res) => {
  const conversation = await conversationService.updateConversation(req.user._id, req.params.id, req.body);
  res.json({ success: true, conversation });
};

const remove = async (req, res) => {
  await conversationService.deleteConversation(req.user._id, req.params.id);
  res.json({ success: true });
};

const sendMessage = async (req, res) => {
  const wantsStream = req.headers.accept?.includes('text/event-stream');

  if (wantsStream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const result = await conversationService.sendMessage(
      req.user._id,
      req.params.id,
      req.body,
      (chunk, full) => {
        res.write(`data: ${JSON.stringify({ type: 'chunk', chunk, full })}\n\n`);
      }
    );

    res.write(`data: ${JSON.stringify({ type: 'done', ...result })}\n\n`);
    return res.end();
  }

  const result = await conversationService.sendMessage(req.user._id, req.params.id, req.body);
  res.status(201).json({ success: true, ...result });
};

const editMessage = async (req, res) => {
  const message = await conversationService.editMessage(
    req.user._id,
    req.params.id,
    req.params.messageId,
    req.body.content
  );
  res.json({ success: true, message });
};

const react = async (req, res) => {
  const message = await conversationService.addReaction(
    req.user._id,
    req.params.id,
    req.params.messageId,
    req.body.emoji
  );
  res.json({ success: true, message });
};

const listFolders = async (req, res) => {
  const folders = await conversationService.listFolders(req.user._id);
  res.json({ success: true, folders });
};

const createFolder = async (req, res) => {
  const folder = await conversationService.createFolder(req.user._id, req.body);
  res.status(201).json({ success: true, folder });
};

const moveToFolder = async (req, res) => {
  const conversation = await conversationService.moveToFolder(
    req.user._id,
    req.params.id,
    req.body.folderId
  );
  res.json({ success: true, conversation });
};

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  sendMessage,
  editMessage,
  react,
  listFolders,
  createFolder,
  moveToFolder,
};
