#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');

/**
 * Metadata Verification Tool
 * Checks metadata before and after cleaning to verify the process works
 */

class MetadataVerifier {
  constructor() {
    this.supportedFormats = [
      '.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm',
      '.mp3', '.wav', '.flac', '.aac', '.ogg', '.m4a', '.wma'
    ];
  }

  /**
   * Extract metadata from video/audio file using FFprobe
   * @param {string} filePath
   * @returns {Promise<Object>}
   */
  async extractMetadata(filePath) {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) reject(err);
        else resolve(metadata);
      });
    });
  }

  /**
   * Format metadata for display
   * @param {Object} metadata
   * @returns {Object}
   */
  formatMetadata(metadata) {
    const format = metadata.format || {};
    const streams = metadata.streams || [];

    return {
      // File information
      filename: path.basename(format.filename || ''),
      size: format.size ? `${(format.size / (1024 * 1024)).toFixed(2)} MB` : 'Unknown',
      duration: format.duration ? `${Math.round(format.duration)}s` : 'Unknown',

      // Metadata fields (these should be removed by cleaner)
      title: format.tags?.title || 'None',
      artist: format.tags?.artist || 'None',
      album: format.tags?.album || 'None',
      date: format.tags?.date || 'None',
      creation_time: format.tags?.creation_time || 'None',
      encoder: format.tags?.encoder || 'None',
      comment: format.tags?.comment || 'None',
      copyright: format.tags?.copyright || 'None',
      language: format.tags?.language || 'None',
      genre: format.tags?.genre || 'None',

      // EXIF/technical-style fields
      location: format.tags?.location || 'None',
      gps: format.tags?.gps || 'None',
      make: format.tags?.make || 'None',
      model: format.tags?.model || 'None',
      software: format.tags?.software || 'None',

      // Stream information
      videoStreams: streams.filter(s => s.codec_type === 'video').length,
      audioStreams: streams.filter(s => s.codec_type === 'audio').length,

      // All tags (for comprehensive check)
      allTags: format.tags || {}
    };
  }

  /**
   * Display metadata
   * @param {Object} metadata
   * @param {string} label
   */
  displayMetadata(metadata, label) {
    console.log(`\n🔍 ${label} CLEANING:`);
    console.log('='.repeat(50));
    console.log(`📁 File: ${metadata.filename}`);
    console.log(`📏 Size: ${metadata.size}`);
    console.log(`⏱️  Duration: ${metadata.duration}`);
    console.log(`🎬 Video streams: ${metadata.videoStreams}`);
    console.log(`🎵 Audio streams: ${metadata.audioStreams}`);

    console.log('\n📋 METADATA FIELDS:');
    console.log(`   Title: ${metadata.title}`);
    console.log(`   Artist: ${metadata.artist}`);
    console.log(`   Album: ${metadata.album}`);
    console.log(`   Date: ${metadata.date}`);
    console.log(`   Creation Time: ${metadata.creation_time}`);
    console.log(`   Encoder: ${metadata.encoder}`);
    console.log(`   Comment: ${metadata.comment}`);
    console.log(`   Copyright: ${metadata.copyright}`);
    console.log(`   Language: ${metadata.language}`);
    console.log(`   Genre: ${metadata.genre}`);
    console.log(`   Location: ${metadata.location}`);
    console.log(`   GPS: ${metadata.gps}`);
    console.log(`   Make: ${metadata.make}`);
    console.log(`   Model: ${metadata.model}`);
    console.log(`   Software: ${metadata.software}`);

    const tagCount = Object.keys(metadata.allTags).length;
    console.log(`\n📊 Total metadata fields: ${tagCount}`);

    if (tagCount > 0) {
      console.log('\n📝 All metadata fields:');
      Object.entries(metadata.allTags).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }
  }

  /**
   * Compare before and after
   * @param {Object} before
   * @param {Object} after
   */
  compareMetadata(before, after) {
    console.log('\n🔍 COMPARISON RESULTS:');
    console.log('='.repeat(50));

    const beforeTags = Object.keys(before.allTags).length;
    const afterTags = Object.keys(after.allTags).length;

    console.log(`📊 Metadata fields before: ${beforeTags}`);
    console.log(`📊 Metadata fields after: ${afterTags}`);
    console.log(`📊 Fields removed: ${beforeTags - afterTags}`);

    if (afterTags === 0) {
      console.log('✅ SUCCESS: All metadata has been removed!');
    } else {
      console.log('⚠️  WARNING: Some metadata remains');
      console.log('\nRemaining metadata:');
      Object.entries(after.allTags).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }
  }

  /**
   * Verify metadata cleaning for a file
   * @param {string} filePath
   */
  async verifyCleaning(filePath) {
    try {
      console.log('🔍 METADATA VERIFICATION TOOL');
      console.log('='.repeat(50));
      console.log('📹 Video & Audio files supported');

      if (!fs.existsSync(filePath)) {
        console.error('❌ Error: File does not exist');
        return;
      }

      // BEFORE
      console.log('📥 Extracting original metadata...');
      const originalMetadata = await this.extractMetadata(filePath);
      const before = this.formatMetadata(originalMetadata);
      this.displayMetadata(before, 'BEFORE');

      // Clean the file
      console.log('\n🧹 Cleaning metadata...');
      const MediaMetadataCleaner = require('./index');
      const cleaner = new MediaMetadataCleaner();
      const outputPath = cleaner.generateOutputPath(filePath);
      await cleaner.cleanMetadata(filePath, outputPath);

      // AFTER
      console.log('\n📥 Extracting cleaned metadata...');
      const cleanedMetadata = await this.extractMetadata(outputPath);
      const after = this.formatMetadata(cleanedMetadata);
      this.displayMetadata(after, 'AFTER');

      // Compare
      this.compareMetadata(before, after);

    } catch (error) {
      console.error('💥 Error during verification:', error.message);
    }
  }
}

// CLI
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('🔍 Metadata Verification Tool');
    console.log('============================');
    console.log('');
    console.log('Usage: node verify.js <file-path>');
    console.log('');
    console.log('This tool will:');
    console.log('1. Extract metadata from your video/audio file');
    console.log('2. Clean the metadata using the main app');
    console.log('3. Extract metadata from the cleaned file');
    console.log('4. Compare before/after to prove cleaning works');
    console.log('');
    console.log('Examples:');
    console.log('  node verify.js video.mp4');
    console.log('  node verify.js audio.mp3');
    process.exit(0);
  }

  const inputPath = args[0];
  const verifier = new MetadataVerifier();
  verifier.verifyCleaning(inputPath);
}

if (require.main === module) {
  main();
}

module.exports = MetadataVerifier;
