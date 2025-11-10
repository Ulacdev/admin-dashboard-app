const fs = require('fs')
const path = require('path')
const { PNG } = require('pngjs')

const uploadsDir = path.join(__dirname, '..', 'public', 'uploads')

function removeBackgroundFromFile(inputPath, outputPath, threshold = 250) {
    return new Promise((resolve, reject) => {
        fs.createReadStream(inputPath)
            .pipe(new PNG())
            .on('parsed', function () {
                for (let y = 0; y < this.height; y++) {
                    for (let x = 0; x < this.width; x++) {
                        const idx = (this.width * y + x) << 2
                        const r = this.data[idx]
                        const g = this.data[idx + 1]
                        const b = this.data[idx + 2]
                        // if pixel is close to white, make transparent
                        if (r >= threshold && g >= threshold && b >= threshold) {
                            this.data[idx + 3] = 0
                        }
                    }
                }

                this.pack().pipe(fs.createWriteStream(outputPath)).on('finish', () => resolve(outputPath)).on('error', reject)
            })
            .on('error', reject)
    })
}

async function run() {
    if (!fs.existsSync(uploadsDir)) {
        console.error('Uploads directory not found:', uploadsDir)
        process.exit(1)
    }

    const files = fs.readdirSync(uploadsDir)
        .filter((f) => f.toLowerCase().endsWith('.png'))

    if (files.length === 0) {
        console.log('No PNG files found in uploads folder')
        process.exit(0)
    }

    console.log('Found PNG files:', files)

    for (const f of files) {
        const inputPath = path.join(uploadsDir, f)
        const parsed = path.parse(f)
        const outName = `${parsed.name}-transparent${parsed.ext}`
        const outputPath = path.join(uploadsDir, outName)

        try {
            await removeBackgroundFromFile(inputPath, outputPath)
            console.log('Created:', outputPath)
        } catch (err) {
            console.error('Failed processing', inputPath, err)
        }
    }
}

run()
    .then(() => {
        console.log('Done')
        process.exit(0)
    })
    .catch((e) => {
        console.error('Error', e)
        process.exit(1)
    })
