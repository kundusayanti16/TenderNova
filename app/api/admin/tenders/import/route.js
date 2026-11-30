export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import Tender from '@/models/Tender';
import { requireAdmin } from '@/lib/auth';
import { parseCsvText, validateTenderInput } from '@/lib/validation';

/**
 * Splits pipe-separated list fields inside CSV cells (e.g., "Udyam Registration|GST Registration").
 */
function splitPipeList(val) {
  if (!val) return [];
  return String(val)
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function POST(request) {
  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const csvText = String(body?.csvText || '');

    if (!csvText.trim()) {
      return Response.json({ error: 'CSV content is required.' }, { status: 400 });
    }

    const rows = parseCsvText(csvText);
    if (rows.length === 0) {
      return Response.json(
        { error: 'No valid data rows found. Ensure CSV includes header and at least one row.' },
        { status: 400 }
      );
    }

    await connectDB();

    let importedCount = 0;
    let updatedCount = 0;
    const rowErrors = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const payload = {
        title: r.title,
        referenceNumber: r.referenceNumber,
        description: r.description,
        issuingDepartment: r.issuingDepartment,
        category: r.category,
        industry: r.industry,
        requiredProductsServices: splitPipeList(r.requiredProductsServices),
        tenderLocation: r.tenderLocation,
        eligibleStates: splitPipeList(r.eligibleStates),
        estimatedValue: r.estimatedValue,
        minAnnualTurnover: r.minAnnualTurnover || 0,
        requiredCertificates: splitPipeList(r.requiredCertificates),
        preferredCertificates: splitPipeList(r.preferredCertificates),
        requiredExperienceYears: r.requiredExperienceYears || 0,
        mandatoryRequirements: splitPipeList(r.mandatoryRequirements),
        preferredRequirements: splitPipeList(r.preferredRequirements),
        publicationDate: r.publicationDate || new Date().toISOString(),
        submissionDeadline: r.submissionDeadline,
        officialUrl: r.officialUrl || 'https://eprocure.gov.in/',
        status: r.status || 'Open',
        isDemoData: r.isDemoData === 'false' ? false : true,
        sourceLabel: r.sourceLabel || 'Admin CSV Imported Record',
      };

      const { isValid, errors, data } = validateTenderInput(payload);
      if (!isValid) {
        rowErrors.push(`Row ${i + 2} (${r.referenceNumber || 'unknown'}): ${errors.join(' ')}`);
        continue;
      }

      const existing = await Tender.findOne({ referenceNumber: data.referenceNumber });
      if (existing) {
        await Tender.findByIdAndUpdate(existing._id, {
          ...data,
          lastUpdated: new Date(),
        });
        updatedCount++;
      } else {
        await Tender.create({
          ...data,
          createdBy: user._id,
          lastUpdated: new Date(),
        });
        importedCount++;
      }
    }

    return Response.json(
      {
        message: `CSV import processed: ${importedCount} created, ${updatedCount} updated.`,
        importedCount,
        updatedCount,
        errorCount: rowErrors.length,
        rowErrors,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('POST /api/admin/tenders/import error:', error);
    return Response.json({ error: 'Unable to import CSV tenders.' }, { status: 500 });
  }
}
