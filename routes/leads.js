// routes/leads.js
import express from 'express';

const router = express.Router();

// Mock array mirroring our 'leads_directory' database data for local testing
const mockLeadsDb = [
  { id: 1, instagramAccountId: 'your_stored_instagram_account_id', instagramUserId: 'user_101', email: 'alex@example.com', phone: '+123456789', collectedData: { user_type: 'Developer' }, createdAt: '2026-07-01 10:00:00' },
  { id: 2, instagramAccountId: 'your_stored_instagram_account_id', instagramUserId: 'user_102', email: 'sarah@design.co', phone: '+987654321', collectedData: { user_type: 'Creator' }, createdAt: '2026-07-02 14:22:00' }
];

/**
 * EXPORT LEADS TO CSV FILE
 * GET /api/leads/export/:instagramAccountId
 */
router.get('/export/:instagramAccountId', async (req, res) => {
  const { instagramAccountId } = req.params;

  try {
    console.log(`📊 Compiling lead list for CSV download on channel: ${instagramAccountId}`);

    // 1. Fetch targeted leads. In production, run your query here:
    // const result = await db.query('SELECT instagram_user_id, email, phone, collected_data, created_at FROM leads_directory WHERE instagram_account_id = $1 ORDER BY created_at DESC', [instagramAccountId]);
    // const records = result.rows;
    const records = mockLeadsDb.filter(lead => lead.instagramAccountId === instagramAccountId);

    if (records.length === 0) {
      return res.status(404).send('No lead records found for this channel to export.');
    }

    // 2. Set up HTTP file download attachment headers
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=dmwise_leads_${instagramAccountId}_${Date.now()}.csv`);

    // 3. Define the spreadsheet headers
    const csvHeaders = ['Lead ID', 'Instagram User ID', 'Email', 'Phone', 'Captured Variables', 'Date Collected'];
    
    // Start writing the file contents array strings
    let csvContent = csvHeaders.join(',') + '\n';

    // 4. Iterate over rows and sanitize fields to prevent broken CSV parsing breaks
    records.forEach(row => {
      // Escape inner quotes inside JSON blocks to keep rows cohesive
      const variablesString = JSON.stringify(row.collectedData || {}).replace(/"/g, '""');

      const csvRow = [
        row.id,
        `"${row.instagramUserId}"`,
        row.email ? `"${row.email}"` : '""',
        row.phone ? `"${row.phone}"` : '""',
        `"${variablesString}"`, // Enclosing stringified payload safely in outer quotes
        `"${row.createdAt}"`
      ];

      csvContent += csvRow.join(',') + '\n';
    });

    // 5. Send the compiled spreadsheet buffer directly out to the pipeline browser request stream
    return res.status(200).send(csvContent);

  } catch (error) {
    console.error('❌ CSV export pipeline broke:', error);
    return res.status(500).send('An unexpected error occurred while generating your spreadsheet.');
  }
});

export default router;