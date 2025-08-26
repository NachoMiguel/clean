# Video & Audio Metadata Cleaner

A simple Node.js application that removes all metadata from video and audio files while preserving quality.

## Features

- 🎬 **Supports multiple formats**: MP4, AVI, MOV, MKV, WMV, FLV, WebM, MP3, WAV, FLAC, AAC, OGG, M4A, WMA
- 🚀 **Fast processing**: Uses FFmpeg for efficient video processing
- 📊 **Progress tracking**: Real-time progress updates during processing
- 🔒 **Privacy focused**: Removes ALL metadata (EXIF, GPS, creation date, etc.)
- 💾 **Quality preservation**: Maintains original video/audio quality
- 📁 **Smart output**: Creates cleaned files with "_clean" suffix

## Prerequisites

### 1. Install Node.js
Download and install Node.js from [nodejs.org](https://nodejs.org/) (version 14 or higher)

### 2. Install FFmpeg
This application requires FFmpeg to be installed on your system.

#### Windows:
1. Download FFmpeg from [ffmpeg.org](https://ffmpeg.org/download.html)
2. Extract to a folder (e.g., `C:\ffmpeg`)
3. Add FFmpeg to your PATH environment variable
4. Restart your terminal/command prompt

#### macOS:
```bash
brew install ffmpeg
```

#### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install ffmpeg
```

## Installation

1. **Clone or download this project**
2. **Install dependencies**:
   ```bash
   npm install
   ```

## Usage

### Basic Usage
```bash
node index.js <file-path>
```

### Examples
```bash
# Clean a video in the same directory
node index.js video.mp4

# Clean an audio file
node index.js audio.mp3

# Clean a video with spaces in the path (Windows)
node index.js "C:\Videos\my video.mp4"

# Clean an audio file with spaces in the path
node index.js "C:\Music\my song.mp3"
```

### Verify Metadata Cleaning
To prove that the app is actually cleaning metadata, use the verification tool:

```bash
# Verify metadata cleaning (shows before/after comparison)
node verify.js video.mp4
node verify.js audio.mp3
```

This will:
1. Extract and display ALL metadata from your original file
2. Clean the file using the main app
3. Extract and display metadata from the cleaned file
4. Compare before/after to prove cleaning worked

### YouTube SEO Optimization
For YouTube creators who want to optimize their videos for better ranking:

```bash
# Add YouTube SEO metadata
node youtube-seo-optimizer.js video.mp4
```

This will:
1. Prompt for video title, description, keywords, etc.
2. Add YouTube-optimized metadata for better SEO
3. Create a file with "_youtube_optimized" suffix

### Complete YouTube Workflow
For the ultimate YouTube preparation (clean + optimize):

```bash
# Complete workflow: clean metadata + add YouTube SEO
node youtube-workflow.js video.mp4
```

This will:
1. 🧹 Clean all existing metadata (privacy)
2. 🎯 Add YouTube SEO optimization
3. 📁 Create final "_youtube_ready" file
4. 🧹 Clean up temporary files

### What it does
1. **Validates** the input file exists and is a supported format
2. **Shows** file information (name, size, location)
3. **Processes** the video to remove all metadata
4. **Creates** a new file with "_clean" suffix
5. **Displays** progress and final statistics

## Output

The application will create a cleaned version of your video with the suffix "_clean" added to the filename.

**Example:**
- Input: `my_video.mp4`
- Output: `my_video_clean.mp4`

## Supported Formats

### Video Formats
- **MP4** (.mp4)
- **AVI** (.avi)
- **MOV** (.mov)
- **MKV** (.mkv)
- **WMV** (.wmv)
- **FLV** (.flv)
- **WebM** (.webm)

### Audio Formats
- **MP3** (.mp3)
- **WAV** (.wav)
- **FLAC** (.flac)
- **AAC** (.aac)
- **OGG** (.ogg)
- **M4A** (.m4a)
- **WMA** (.wma)

## What Metadata is Removed

- **EXIF data** (camera information, GPS coordinates)
- **Creation/modification dates**
- **Software information**
- **Author/creator details**
- **Comments and descriptions**
- **All other embedded metadata**

## Troubleshooting

### "FFmpeg not found" error
- Ensure FFmpeg is properly installed and added to your PATH
- Restart your terminal after installing FFmpeg

### "File does not exist" error
- Check the file path is correct
- Use quotes around paths with spaces

### "Unsupported file format" error
- Check that your video file has a supported extension
- The file must have one of the supported extensions listed above

## Security & Privacy

This tool is designed for privacy-conscious users who want to remove potentially sensitive metadata from their videos. The cleaned videos will:

- ✅ Maintain original video quality
- ✅ Maintain original audio quality
- ✅ Remove all embedded metadata
- ✅ Be completely anonymous

## License

MIT License - feel free to use and modify as needed.

## Contributing

Feel free to submit issues or pull requests to improve this tool. 