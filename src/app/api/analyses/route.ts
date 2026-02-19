import { NextResponse } from 'next/server';
import fs from 'fs';

export async function GET() {
  try {
    const analysesFile = '/home/agentadmin/.openclaw/workspace/crypto-trader/logs/latest-analyses.json';
    
    if (!fs.existsSync(analysesFile)) {
      // Return mock data if no analyses exist
      return NextResponse.json({ analyses: [] });
    }
    
    const data = fs.readFileSync(analysesFile, 'utf-8');
    const analyses = JSON.parse(data);
    
    return NextResponse.json({ analyses });
  } catch (err) {
    return NextResponse.json({ analyses: [] }, { status: 200 });
  }
}
