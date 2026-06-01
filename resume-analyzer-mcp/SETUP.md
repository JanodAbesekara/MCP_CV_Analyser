# Complete Setup Guide - AI Career Coach Agent

A comprehensive guide to setting up and using the AI Career Coach Agent with Ollama.

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Step-by-Step Setup](#step-by-step-setup)
3. [Ollama Configuration](#ollama-configuration)
4. [Running the Server](#running-the-server)
5. [Testing the Installation](#testing-the-installation)
6. [Integration with MCP Clients](#integration-with-mcp-clients)
7. [Troubleshooting](#troubleshooting)

## System Requirements

### Hardware
- **CPU**: Modern multi-core processor (Intel Core i5+, AMD Ryzen 5+, or Apple Silicon)
- **RAM**: Minimum 8GB (16GB+ recommended)
- **Disk Space**: 5GB+ for Ollama models, 500MB for the project
- **GPU** (Optional): NVIDIA/AMD for faster processing

### Software
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher (comes with Node.js)
- **Ollama**: Latest version
- **Git** (optional, for cloning)

### Operating System
- Windows 10/11
- macOS 12+
- Linux (Ubuntu 20.04+, Fedora, etc.)

## Step-by-Step Setup

### Step 1: Install Node.js

1. Visit https://nodejs.org/
2. Download **LTS version** (v20 or v18)
3. Run the installer and follow defaults
4. Verify installation:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Install Ollama

1. Visit https://ollama.ai
2. Download for your operating system
3. Install and run Ollama
4. Keep Ollama running in the background

### Step 3: Pull a Model

Open terminal and run:

```bash
# For best results (recommended)
ollama pull llama3

# OR for faster/lighter alternative
ollama pull llama2
```

Wait for download to complete (2-20GB depending on model).

### Step 4: Clone/Download the Project

```bash
# Option A: Clone from git
git clone <repository-url>
cd resume-analyzer-mcp

# Option B: Or extract the ZIP file and navigate to the directory
cd resume-analyzer-mcp
```

### Step 5: Install Project Dependencies

```bash
npm install
```

Wait for all packages to install (about 2-3 minutes).

### Step 6: Configure Environment

```bash
# Copy example configuration
cp .env.example .env

# Edit .env (use your editor)
```

Edit `.env` with these values:
```env
OLLAMA_API_URL=http://localhost:11434
OLLAMA_MODEL=llama3
NODE_ENV=development
```

### Step 7: Verify Ollama Connection

Test that Ollama is accessible:

```bash
curl http://localhost:11434/api/tags
```

Should return JSON with available models.

## Ollama Configuration

### Starting Ollama

#### Windows
- Ollama starts automatically with the system
- Or open Ollama from Start Menu
- Should show in system tray

#### macOS
```bash
ollama serve
```

#### Linux
```bash
ollama serve
# OR if installed as service
systemctl start ollama
```

### Selecting a Model

Best models for resume analysis (in order of quality):

1. **llama3** (Best)
   - Best JSON parsing
   - Better understanding
   - 8GB - 70GB RAM
   ```bash
   ollama pull llama3
   ```

2. **llama2** (Good)
   - Lighter weight
   - Still reliable
   - 4GB - 40GB RAM
   ```bash
   ollama pull llama2
   ```

3. **mistral** (Alternative)
   - Fast processing
   - Good for quick analyses
   - 4GB - 15GB RAM
   ```bash
   ollama pull mistral
   ```

Set your choice in `.env`:
```env
OLLAMA_MODEL=llama3
```

### Memory Allocation

To allocate more memory to Ollama (Windows):

1. Open Settings (Ctrl+,) in Ollama
2. Increase allocated resources
3. Or set environment variable:
   ```bash
   set OLLAMA_MEMORY=16000  # in MB
   ```

## Running the Server

### Using Quick Start (Recommended)

#### Windows
```bash
quickstart.bat
```

#### macOS/Linux
```bash
bash quickstart.sh
```

### Manual Start

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

### Expected Output
```
Starting AI Career Coach Agent MCP Server...
Ollama URL: http://localhost:11434
Ollama Model: llama3
AI Career Coach Agent MCP Server started
```

Server is now ready for connections!

## Testing the Installation

### Test 1: Check Ollama

```bash
curl http://localhost:11434/api/tags
```

Response should show available models.

### Test 2: Check Server Status

The server logs output to console. Look for:
- "MCP Server started"
- No error messages

### Test 3: Test with Sample Resume

Use the example resume in `examples.js`:

1. Read the sample resume
2. Call `analyze_resume` tool
3. Should return structured resume data

## Integration with MCP Clients

### Using with Claude (Claude Desktop)

1. Add to `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "resume-analyzer": {
      "command": "node",
      "args": ["C:/path/to/resume-analyzer-mcp/index.js"]
    }
  }
}
```

2. Restart Claude Desktop
3. Resume analyzer tools will appear in Claude

### Using with VS Code

1. Install MCP Client extension
2. Configure server endpoint
3. Connect to stdio transport
4. Tools become available in chat

### Using with Other MCP Clients

Most MCP clients can connect via:
- **Protocol**: stdio or HTTP
- **Endpoint**: Configured in your MCP client setup
- **Tools**: Auto-discovered from server

## Troubleshooting

### Issue: Ollama Not Running

**Error**: "Failed to communicate with Ollama"

**Solution**:
1. Start Ollama: `ollama serve`
2. Check URL in `.env`
3. Verify: `curl http://localhost:11434/api/tags`
4. Check firewall settings

### Issue: Port Already in Use

**Error**: "Address already in use"

**Solution**:
1. Change Ollama port in `.env`
2. Or kill existing process:
   - Windows: `taskkill /IM ollama.exe`
   - macOS/Linux: `pkill ollama`

### Issue: Out of Memory

**Error**: "CUDA out of memory" or "OOM"

**Solution**:
1. Use smaller model (llama2 instead of llama3)
2. Reduce context size in prompts
3. Increase system RAM allocation to Ollama
4. Close other applications
5. Add swap/pagefile:
   - Windows: Virtual memory settings
   - Linux: `sudo fallocate -l 4G /swapfile`

### Issue: JSON Parsing Fails

**Error**: "Failed to parse JSON"

**Solution**:
1. Ensure model is llama3 (better JSON)
2. Check prompt doesn't exceed token limit
3. Add error handling in client code
4. Try simpler resume for testing

### Issue: Slow Performance

**Problem**: Tool execution takes 2+ minutes

**Solution**:
1. Use faster model (llama2, mistral)
2. Allocate more GPU memory
3. Use smaller resumes for testing
4. Reduce context in prompts
5. Check system resources

### Issue: Model Not Found

**Error**: "Model not found"

**Solution**:
1. Pull the model: `ollama pull llama3`
2. Check available models: `ollama list`
3. Update `OLLAMA_MODEL` in `.env`
4. Restart server

### Issue: Connection Timeout

**Error**: "Timeout waiting for Ollama"

**Solution**:
1. Increase timeout in `aiService.ts` (currently 5 min)
2. Use faster model
3. Reduce resume length
4. Check Ollama is responsive

### Issue: Invalid Resume Format

**Error**: Resume not parsing correctly

**Solution**:
1. Ensure resume is plain text or clean PDF
2. Check for special characters
3. Try with sample resume from `examples.js`
4. Check file encoding (UTF-8)

## Performance Optimization

### For Faster Analysis
1. Use llama2 instead of llama3
2. Shorter resumes process faster
3. Allocate GPU if available
4. Reduce token limits in prompts
5. Batch process multiple resumes

### For Better Quality
1. Use llama3 model
2. Provide complete resume information
3. Include job descriptions for matching
4. Allow full processing time
5. Use comprehensive_analysis tool

## Advanced Configuration

### Custom Model Parameters

Edit prompts in tool files to adjust:
- `temperature`: 0.7 default (0-1, higher = more creative)
- `top_p`: 0.9 default (0-1, nucleus sampling)
- `top_k`: Diversity of responses

### Extend Functionality

Add new tools:
1. Create new file in `src/tools/`
2. Implement tool function
3. Register in `src/server.ts`
4. Add schema definition
5. Export and use

### Custom System Prompt

Edit `SYSTEM_PROMPT.md` to customize behavior:
1. Adjust analysis criteria
2. Change output format
3. Modify recommendations
4. Refine prompts

## Maintenance

### Regular Tasks

- **Weekly**: Check Ollama version (`ollama -v`)
- **Monthly**: Update Node packages (`npm update`)
- **Quarterly**: Review analysis quality

### Logs

Server logs appear in console. To save logs:
```bash
npm run dev > logs.txt 2>&1
```

### Updates

Check for updates:
```bash
npm check
npm outdated
```

Update dependencies:
```bash
npm update
npm audit fix
```

## Security Considerations

1. **Local Processing**: All data stays on your machine
2. **No External APIs**: Doesn't send data to cloud
3. **No Authentication**: For local use only
4. **HTTPS**: Use only with trusted networks
5. **Data Privacy**: No resume data is logged

## Performance Benchmarks

Expected performance on typical hardware:

| Tool | Time | Notes |
|------|------|-------|
| Parse Resume PDF | 1-5 sec | Depends on file size |
| Analyze Resume | 10-30 sec | Structure extraction |
| ATS Score | 15-45 sec | Keyword analysis |
| Job Match | 20-60 sec | Comparison analysis |
| Skill Gap | 30-90 sec | Market analysis |
| Full Analysis | 3-8 min | All tools combined |

Times vary by:
- Model used (llama2 vs llama3)
- Hardware (CPU/GPU)
- Resume length
- Model temperature

## Getting Help

1. Check the README.md
2. Review SYSTEM_PROMPT.md
3. Check examples.js
4. Review tool documentation in code
5. Check troubleshooting section above

## Next Steps

1. **Start the server**: `npm run dev`
2. **Test with sample resume**: Use examples.js
3. **Try comprehensive analysis**: Test all tools
4. **Integrate with MCP client**: Connect VS Code or Claude
5. **Process your resume**: Upload and analyze

---

**Last Updated**: 2026
**Version**: 1.0.0
**Status**: Fully Functional ✅
