const fs = require('fs');
const path = require('path');
const { env } = require('../config/env');
const { cosineSimilarity } = require('./localEmbeddingService');

class LocalVectorStore {
  constructor(indexPath) {
    this.indexPath = indexPath;
    this.store = this.load();
  }

  load() {
    const directory = path.dirname(this.indexPath);
    fs.mkdirSync(directory, { recursive: true });

    if (!fs.existsSync(this.indexPath)) {
      return { documents: [], chunks: [] };
    }

    try {
      return JSON.parse(fs.readFileSync(this.indexPath, 'utf8'));
    } catch (error) {
      console.warn('Unable to parse persisted RAG store. Starting with an empty index.');
      return { documents: [], chunks: [] };
    }
  }

  save() {
    fs.writeFileSync(this.indexPath, JSON.stringify(this.store, null, 2));
  }

  reload() {
    this.store = this.load();
  }

  upsertDocument(documentRecord, chunks) {
    this.reload();
    this.store.documents = this.store.documents.filter(
      (existingDocument) => existingDocument.id !== documentRecord.id
    );
    this.store.chunks = this.store.chunks.filter(
      (existingChunk) => existingChunk.documentId !== documentRecord.id
    );

    this.store.documents.push(documentRecord);
    this.store.chunks.push(...chunks);
    this.save();
  }

  search(queryVector, limit = env.retrievalLimit) {
    this.reload();
    return this.store.chunks
      .map((chunk) => ({
        ...chunk,
        score: cosineSimilarity(queryVector, chunk.embedding),
      }))
      .sort((left, right) => right.score - left.score)
      .slice(0, limit);
  }

  getStats() {
    this.reload();
    return {
      documentCount: this.store.documents.length,
      chunkCount: this.store.chunks.length,
    };
  }
}

const vectorStore = new LocalVectorStore(env.ragIndexPath);

module.exports = {
  vectorStore,
};
