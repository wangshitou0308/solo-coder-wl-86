import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { Clothing, Incident } from '@/types';
import {
  CATEGORY_LABELS,
  BLEACH_TYPE_LABELS,
  DRYING_METHOD_LABELS,
  DRY_CLEAN_SOLVENT_LABELS,
  INCIDENT_TYPE_LABELS,
} from '@/types';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: Record<string, unknown>) => jsPDF;
  }
}

export function exportCareManual(clothing: Clothing[], incidents: Incident[]) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(126, 200, 227);
  doc.text('Care Guide', 20, 30);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(45, 45, 45);
  doc.text('Home Clothing Care Manual', 20, 40);

  doc.setFontSize(10);
  doc.setTextColor(184, 176, 166);
  doc.text(`Generated: ${new Date().toLocaleDateString('zh-CN')}`, 20, 48);
  doc.text(`Total: ${clothing.length} items`, 20, 54);

  doc.setDrawColor(126, 200, 227);
  doc.setLineWidth(0.5);
  doc.line(20, 58, 190, 58);

  let yPos = 65;

  clothing.forEach((item, index) => {
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(45, 45, 45);
    doc.text(`${index + 1}. ${item.name}`, 20, yPos);
    yPos += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(126, 200, 227);
    doc.text(CATEGORY_LABELS[item.category], 20, yPos);
    yPos += 5;

    const careData = [
      ['Wash Temp', `${item.washCare.maxWashTemp}\u00B0C`],
      ['Machine Wash', item.washCare.machineWashable ? 'Yes' : 'No'],
      ['Bleach', BLEACH_TYPE_LABELS[item.washCare.bleachType]],
      ['Drying', DRYING_METHOD_LABELS[item.washCare.dryingMethod]],
      ['Drying Temp', `${item.washCare.dryingTemp}\u00B0C`],
      ['Iron Temp', `${item.washCare.maxIronTemp}\u00B0C`],
      ['Dry Clean', DRY_CLEAN_SOLVENT_LABELS[item.washCare.dryCleanSolvent]],
      ['Fabric', item.fabricComposition],
      ['Storage', item.storageLocation],
    ];

    doc.autoTable({
      startY: yPos,
      head: [],
      body: careData,
      theme: 'plain',
      margin: { left: 20, right: 20 },
      styles: {
        fontSize: 9,
        cellPadding: 2,
        textColor: [45, 45, 45],
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 35, textColor: [184, 176, 166] },
        1: { cellWidth: 60 },
      },
    });

    const docWithLastTable = doc as unknown as { lastAutoTable?: { finalY: number } };
    yPos = docWithLastTable.lastAutoTable
      ? docWithLastTable.lastAutoTable.finalY + 6
      : yPos + 50;

    const itemIncidents = incidents.filter((i) => i.clothingId === item.id);
    if (itemIncidents.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(220, 38, 38);
      doc.text('Incidents:', 20, yPos);
      yPos += 5;

      itemIncidents.forEach((inc) => {
        if (yPos > 275) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(220, 38, 38);
        doc.text(
          `${INCIDENT_TYPE_LABELS[inc.incidentType]} - ${inc.date}`,
          22,
          yPos
        );
        yPos += 4;
        doc.setTextColor(45, 45, 45);
        doc.text(inc.description.substring(0, 80), 22, yPos);
        yPos += 5;
      });
    }

    yPos += 4;
  });

  doc.save('care-manual.pdf');
}
