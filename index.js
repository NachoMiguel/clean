#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');

/**
 * Video & Audio Metadata Cleaner
 * Removes all metadata from video and audio files while preserving quality
 */

class MediaMetadataCleaner {
    constructor() {
        this.supportedFormats = ['.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm', '.mp3', '.wav', '.flac', '.aac', '.ogg', '.m4a', '.wma'];
    }

    /**
     * Check if file exists and is a supported video format
     * @param {string} filePath - Path to the video file
     * @returns {boolean} - True if file is valid
     */
    isValidVideoFile(filePath) {
        if (!fs.existsSync(filePath)) {
            console.error('❌ Error: File does not exist');
            return false;
        }

        const ext = path.extname(filePath).toLowerCase();
        if (!this.supportedFormats.includes(ext)) {
            console.error(`❌ Error: Unsupported file format.`);
            console.error(`📹 Video formats: mp4, avi, mov, mkv, wmv, flv, webm`);
            console.error(`🎵 Audio formats: mp3, wav, flac, aac, ogg, m4a, wma`);
            return false;
        }

        return true;
    }

    /**
     * Generate output filename with "_clean" suffix
     * @param {string} inputPath - Original file path
     * @returns {string} - Output file path
     */
    generateOutputPath(inputPath) {
        const dir = path.dirname(inputPath);
        const name = path.basename(inputPath, path.extname(inputPath));
        const ext = path.extname(inputPath);
        return path.join(dir, `${name}_clean${ext}`);
    }

    /**
     * Detect if file is video or audio based on extension
     * @param {string} filePath - Path to the file
     * @returns {string} - 'video' or 'audio'
     */
    getFileType(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        const videoFormats = ['.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'];
        const audioFormats = ['.mp3', '.wav', '.flac', '.aac', '.ogg', '.m4a', '.wma'];
        
        if (videoFormats.includes(ext)) {
            return 'video';
        } else if (audioFormats.includes(ext)) {
            return 'audio';
        }
        return 'unknown';
    }

    /**
     * Clean metadata from video or audio file
     * @param {string} inputPath - Path to input file
     * @param {string} outputPath - Path for cleaned output file
     * @returns {Promise} - Promise that resolves when cleaning is complete
     */
    async cleanMetadata(inputPath, outputPath) {
        return new Promise((resolve, reject) => {
            const fileType = this.getFileType(inputPath);
            console.log(`🔄 Processing ${fileType}...`);
            
            let command = ffmpeg(inputPath);
            
            // Base options for all files
            let outputOptions = [
                '-map_metadata', '-1'        // Remove all metadata
            ];
            
            // Add stream mapping based on file type
            if (fileType === 'video') {
                outputOptions.push(
                    '-map', '0:v',           // Copy video stream
                    '-map', '0:a?',          // Copy audio stream if exists
                    '-c:v', 'copy',          // Copy video codec
                    '-c:a', 'copy'           // Copy audio codec
                );
            } else if (fileType === 'audio') {
                outputOptions.push(
                    '-map', '0:a',           // Copy audio stream only
                    '-c:a', 'copy'           // Copy audio codec
                );
            }
            
            command
                .outputOptions(outputOptions)
                .output(outputPath)
                .on('start', (commandLine) => {
                    console.log(`🚀 Starting metadata removal for ${fileType}...`);
                })
                .on('progress', (progress) => {
                    if (progress.percent) {
                        console.log(`📊 Progress: ${Math.round(progress.percent)}%`);
                    }
                })
                .on('end', () => {
                    console.log(`✅ Metadata cleaning completed successfully for ${fileType}!`);
                    console.log(`📁 Output file: ${outputPath}`);
                    resolve(outputPath);
                })
                .on('error', (err) => {
                    console.error('❌ Error during processing:', err.message);
                    reject(err);
                })
                .run();
        });
    }

    /**
     * Main method to process video or audio file
     * @param {string} inputPath - Path to input file
     */
    async processFile(inputPath) {
        try {
            console.log('🎬 Video & Audio Metadata Cleaner');
            console.log('==================================\n');

            // Validate input file
            if (!this.isValidVideoFile(inputPath)) {
                return;
            }

            // Get file info
            const stats = await fs.stat(inputPath);
            const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
            console.log(`📁 Input file: ${path.basename(inputPath)}`);
            console.log(`📏 File size: ${fileSizeMB} MB`);
            console.log(`📍 Location: ${path.resolve(inputPath)}\n`);

            // Generate output path
            const outputPath = this.generateOutputPath(inputPath);
            
            // Check if output file already exists
            if (await fs.pathExists(outputPath)) {
                console.log('⚠️  Warning: Output file already exists. It will be overwritten.\n');
            }

            // Process the video
            await this.cleanMetadata(inputPath, outputPath);

            // Show final stats
            const outputStats = await fs.stat(outputPath);
            const outputSizeMB = (outputStats.size / (1024 * 1024)).toFixed(2);
            console.log(`\n📊 Final Stats:`);
            console.log(`   Original size: ${fileSizeMB} MB`);
            console.log(`   Cleaned size: ${outputSizeMB} MB`);
            console.log(`   Size difference: ${(fileSizeMB - outputSizeMB).toFixed(2)} MB`);

        } catch (error) {
            console.error('💥 Fatal error:', error.message);
            process.exit(1);
        }
    }
}

// CLI Interface
function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('🎬 Video & Audio Metadata Cleaner');
        console.log('==================================');
        console.log('');
        console.log('Usage: node index.js <file-path>');
        console.log('');
        console.log('Examples:');
        console.log('  node index.js video.mp4');
        console.log('  node index.js audio.mp3');
        console.log('  node index.js "C:\\Videos\\my video.mp4"');
        console.log('  node index.js "C:\\Music\\song.mp3"');
        console.log('');
        console.log('📹 Video formats: mp4, avi, mov, mkv, wmv, flv, webm');
        console.log('🎵 Audio formats: mp3, wav, flac, aac, ogg, m4a, wma');
        console.log('');
        console.log('Note: This tool removes ALL metadata while preserving quality.');
        console.log('');
        console.log('🔧 Additional Tools Available:');
        console.log('  node verify.js <file>           - Verify metadata cleaning');
        console.log('  node youtube-seo-optimizer.js <file> - Add YouTube SEO metadata');
        console.log('  node youtube-workflow.js <file> - Complete workflow (clean + optimize)');
        console.log('');
        console.log('💡 Tip: Use youtube-seo-optimizer.js to add new metadata after cleaning');
        process.exit(0);
    }

    const inputPath = args[0];
    const cleaner = new MediaMetadataCleaner();
    cleaner.processFile(inputPath);
}

// Run the application
if (require.main === module) {
    main();
}

module.exports = MediaMetadataCleaner; 