
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const outputDir = path.join(process.cwd(), 'experimental_vids');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

const generateVideo = (index: number) => {
    const outputPath = path.join(outputDir, `video_${index}.mp4`);
    // Generate a 5-second video with a test pattern and a counter
    const command = `ffmpeg -y -f lavfi -i testsrc=duration=5:size=1280x720:rate=30 -vf "drawtext=text='Experimental Video ${index}':fontcolor=white:fontsize=48:x=(w-text_w)/2:y=(h-text_h)/2" -c:v libx264 -pix_fmt yuv420p "${outputPath}"`;

    console.log(`Generating video ${index}...`);
    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error generating video ${index}:`, error);
            return;
        }
        console.log(`Video ${index} generated successfully.`);
    });
};

console.log('Starting video generation...');
for (let i = 1; i <= 10; i++) {
    generateVideo(i);
}
