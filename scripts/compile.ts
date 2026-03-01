import { compile, createFileManager } from '@noir-lang/noir_wasm';
import { resolve } from 'path';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs';

async function main() {
    console.log("Initializing FileManager...");
    try {
        const fm = createFileManager('/');

        const mainPath = resolve(__dirname, '../circuits/src/main.nr');
        const tomlPath = resolve(__dirname, '../circuits/Nargo.toml');

        // Use unix paths for the internal WASM file manager
        await fm.writeFile('/src/main.nr', (readFileSync(mainPath, 'utf8') as any));
        await fm.writeFile('/Nargo.toml', (readFileSync(tomlPath, 'utf8') as any));

        console.log("Compiling circuit...");
        const result = await compile(fm);

        if (!('program' in result)) {
            console.error("Compilation failed:", result);
            process.exit(1);
        }

        const targetDir = resolve(__dirname, '../circuits/target');
        if (!existsSync(targetDir)) {
            mkdirSync(targetDir);
        }

        writeFileSync(
            resolve(targetDir, 'forbidden_content.json'),
            JSON.stringify(result.program, null, 2)
        );
        console.log("Compilation successful! Saved to target/forbidden_content.json");
    } catch (e) {
        console.error("Error during compilation:", e);
        process.exit(1);
    }
}

main().catch(console.error);
