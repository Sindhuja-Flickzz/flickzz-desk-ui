import * as XLSX from '@e965/xlsx';

export interface RequirementExcelOpeningRow {
  rowNumber: number;
  designation: string;
  skills: string;
  yearsOfExperience: string;
  requiredResourceCount: string;
  personResponsibleEmail: string;
}

export interface RequirementExcelImport {
  rows: RequirementExcelOpeningRow[];
  emptyRowsSkipped: number;
}

export class RequirementExcelError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RequirementExcelError';
  }
}

export class RequirementExcelService {
  createTemplate(): Blob {
    const workbook = XLSX.utils.book_new();
    const openingsSheet = XLSX.utils.aoa_to_sheet([]);
    XLSX.utils.sheet_add_aoa(openingsSheet, [
      [
        'Job Designation',
        'Required Skills',
        'Experience (Years)',
        'No. of Positions',
        'Person Responsible Email'
      ]
    ]);
    openingsSheet['!cols'] = [
      { wch: 28 },
      { wch: 32 },
      { wch: 16 },
      { wch: 28 },
      { wch: 34 }
    ];
    XLSX.utils.book_append_sheet(workbook, openingsSheet, 'Openings');

    const instructionsSheet = XLSX.utils.aoa_to_sheet([
      ['Requirement Openings Template'],
      ['Enter one opening per row on the Openings worksheet.'],
      ['Required headers: Job Designation, Required Skills, Experience (Years), No. of Positions, Person Responsible Email.'],
      ['Do not add Requirement Code; the requirement is created separately.'],
      ['Enter at least one skill. Separate multiple skills with commas.'],
      ['Experience (Years) must be a positive number; decimal values such as 2.5 are supported.'],
      ['No. of Positions must be a positive whole number.'],
      ['Person Responsible Email must belong to an active user in your organization.'],
      ['Replace the example row with your opening details. Completely empty rows are skipped.']
    ]);
    instructionsSheet['!cols'] = [{ wch: 110 }];
    XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instructions');

    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    return new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }

  async parseFile(file: File): Promise<RequirementExcelImport> {
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      throw new RequirementExcelError('Select an Excel .xlsx file.');
    }

    const buffer = await file.arrayBuffer();
    const signature = new Uint8Array(buffer);
    if (signature.length < 4 || signature[0] !== 0x50 || signature[1] !== 0x4b) {
      throw new RequirementExcelError('The selected file is not a valid .xlsx workbook.');
    }

    let workbook: XLSX.WorkBook;
    try {
      workbook = XLSX.read(buffer, { type: 'array' });
    } catch {
      throw new RequirementExcelError(
        'Unable to read this Excel workbook. Check that it is a valid, unprotected .xlsx file.'
      );
    }

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = firstSheetName ? workbook.Sheets[firstSheetName] : undefined;
    const rangeReference = worksheet?.['!ref'];
    if (!worksheet || typeof rangeReference !== 'string') {
      throw new RequirementExcelError('The workbook does not contain an Openings worksheet.');
    }

    const requiredHeaders = [
      'job designation',
      'required skills',
      'experience (years)',
      'no. of positions',
      'person responsible email'
    ];
    const headerAliases: Record<string, string[]> = {
      'job designation': ['job designation', 'designation'],
      'required skills': ['required skills', 'skills'],
      'experience (years)': ['experience (years)', 'year of exp'],
      'no. of positions': ['no. of positions', 'required resource count'],
      'person responsible email': ['person responsible email']
    };
    const headerIndexes = new Map<string, number>();
    const range = XLSX.utils.decode_range(rangeReference);
    for (let column = range.s.c; column <= range.e.c; column++) {
      const cell = worksheet[XLSX.utils.encode_cell({ r: 0, c: column })];
      const header = cell ? XLSX.utils.format_cell(cell).trim().toLowerCase().replace(/\s+/g, ' ') : '';
      if (header) {
        const canonicalHeader = Object.keys(headerAliases).find(key =>
          headerAliases[key].includes(header)
        );
        if (canonicalHeader && !headerIndexes.has(canonicalHeader)) {
          headerIndexes.set(canonicalHeader, column);
        }
      }
    }
    const missingHeaders = requiredHeaders.filter(header => !headerIndexes.has(header));
    if (missingHeaders.length) {
      const labels: Record<string, string> = {
        'job designation': 'Job Designation',
        'required skills': 'Required Skills',
        'experience (years)': 'Experience (Years)',
        'no. of positions': 'No. of Positions',
        'person responsible email': 'Person Responsible Email'
      };
      throw new RequirementExcelError(
        `Missing required column header${missingHeaders.length > 1 ? 's' : ''}: ${
          missingHeaders.map(header => labels[header]).join(', ')
        }.`
      );
    }

    const rows: RequirementExcelOpeningRow[] = [];
    let emptyRowsSkipped = 0;
    for (let rowIndex = 1; rowIndex <= range.e.r; rowIndex++) {
      const values = requiredHeaders.map(header => {
        const column = headerIndexes.get(header)!;
        const cell = worksheet[XLSX.utils.encode_cell({ r: rowIndex, c: column })];
        return cell ? XLSX.utils.format_cell(cell).trim() : '';
      });
      if (values.every(value => !value)) {
        emptyRowsSkipped++;
        continue;
      }
      rows.push({
        rowNumber: rowIndex + 1,
        designation: values[0],
        skills: values[1],
        yearsOfExperience: values[2],
        requiredResourceCount: values[3],
        personResponsibleEmail: values[4]
      });
    }
    return { rows, emptyRowsSkipped };
  }
}
