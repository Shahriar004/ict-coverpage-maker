/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   PDF, PNG and Word Export
========================================== */

const Download = {

  /* Generate filename */

  fname(extension) {

    const clean = value => {

      return String(value || 'cover')

        .replace(
          /[<>:"/\\|?*\u0000-\u001F]/g,
          '-'
        )

        .replace(/\s+/g, '-')

        .slice(0, 80);

    };

    const code = clean(state.doc.code);

    const id = clean(state.students[0]?.id);

    return `BAUST-ICT-${code}-${id}.${extension}`;

  },


  /* Capture cover page */

  async capture() {

    if (!window.html2canvas) {

      throw new Error(
        'Image export library is unavailable.'
      );

    }


    if (document.fonts) {

      try {

        if (isBn(state)) {

          await Promise.all([

            document.fonts.load(
              '400 20px "Noto Serif Bengali"'
            ),

            document.fonts.load(
              '700 20px "Noto Serif Bengali"'
            )

          ]);

        }

        await document.fonts.ready;

      } catch {

        // Use available fallback fonts.

      }

    }


    const page =
      document.getElementById('page');

    if (!page) {

      throw new Error(
        'Cover page preview is unavailable.'
      );

    }


    if (
      page.scrollHeight >
      page.clientHeight + 2
    ) {

      throw new Error(
        'Cover page content exceeds one A4 page. Please shorten the information.'
      );

    }


    const host =
      document.createElement('div');

    host.style.cssText = `
      position: fixed;
      left: -10000px;
      top: 0;
      width: 794px;
      height: 1123px;
      pointer-events: none;
    `;


    const clone = page.cloneNode(true);

    clone.removeAttribute('id');

    host.append(clone);

    document.body.append(host);


    try {

      await Promise.all(

        Array.from(
          clone.querySelectorAll('img')
        ).map(image => {

          return image.decode
            ? image.decode().catch(() => {})
            : Promise.resolve();

        })

      );


      return await html2canvas(clone, {

        scale: 3.125,

        backgroundColor: '#ffffff',

        useCORS: true,

        logging: false

      });

    } finally {

      host.remove();

    }

  },


  /* Save generated file */

  save(blob, filename) {

    if (!blob) {

      throw new Error(
        'Unable to generate the download file.'
      );

    }

    const url = URL.createObjectURL(blob);

    const link =
      document.createElement('a');

    link.href = url;

    link.download = filename;

    document.body.append(link);

    link.click();

    link.remove();

    setTimeout(() => {

      URL.revokeObjectURL(url);

    }, 3000);

  },


  /* ======================================
     PNG EXPORT
  ====================================== */

  async png() {

    const canvas = await this.capture();

    const blob = await new Promise(
      (resolve, reject) => {

        canvas.toBlob(result => {

          if (result) {

            resolve(result);

          } else {

            reject(
              new Error('PNG export failed.')
            );

          }

        }, 'image/png');

      }
    );

    this.save(
      blob,
      this.fname('png')
    );

  },


  /* ======================================
     PDF EXPORT
  ====================================== */

  async pdf() {

    if (!window.jspdf?.jsPDF) {

      throw new Error(
        'PDF export library is unavailable.'
      );

    }

    const canvas = await this.capture();

    const { jsPDF } = window.jspdf;


    const pdf = new jsPDF({

      orientation: 'portrait',

      unit: 'mm',

      format: 'a4',

      compress: true

    });


    pdf.addImage(

      canvas.toDataURL('image/png'),

      'PNG',

      0,

      0,

      210,

      297,

      undefined,

      'FAST'

    );


    pdf.save(
      this.fname('pdf')
    );

  },


  /* Load university logo */

  async img(src, height) {

    let url;

    try {

      const response = await fetch(src);

      if (!response.ok) return null;

      const buffer =
        await response.arrayBuffer();

      url = URL.createObjectURL(
        new Blob([buffer])
      );

      const image = new Image();

      image.src = url;

      await image.decode();

      return {

        buf: buffer,

        w: Math.round(
          height * image.width / image.height
        ),

        h: height

      };

    } catch {

      return null;

    } finally {

      if (url) {

        URL.revokeObjectURL(url);

      }

    }

  },


  /* ======================================
     EDITABLE WORD EXPORT
  ====================================== */

  async docx() {

    if (!window.docx) {

      throw new Error(
        'Word export library is unavailable.'
      );

    }


    const D = window.docx;

    const doc = state.doc;

    const bengali = isBn(state);

    const compact = isCompactDocument(state);

    const labels = LBL[bengali ? 'bn' : 'en'];

    const fixed = bengali ? FIXED_BN : FIXED;

    const color = (
      THEMES[state.theme] || '#000000'
    ).slice(1);

    const alignment = D.AlignmentType;


    const number = value => {

      return bengali
        ? bnDigits(value)
        : value;

    };


    const font = {

      ascii: 'Times New Roman',

      hAnsi: 'Times New Roman',

      cs: 'Nirmala UI'

    };


    const text = (value, options = {}) => {

      return new D.TextRun({

        text: String(value ?? ''),

        font,

        bold: Boolean(options.bold),

        boldComplexScript:
          Boolean(options.bold),

        size: (options.size || 12) * 2,

        sizeComplexScript:
          (options.size || 12) * 2,

        color: options.color || '000000'

      });

    };


    const paragraph = (runs, options = {}) => {

      return new D.Paragraph({

        alignment:
          options.align || alignment.LEFT,

        spacing: {

          before: options.before || 0,

          after: options.after ?? 100

        },

        children:
          Array.isArray(runs) ? runs : [runs]

      });

    };


    const field = (label, value) => {

      return paragraph([

        text(`${label}: `, {

          bold: true,

          size: 14

        }),

        text(value, {

          size: 14

        })

      ], {

        after: 180

      });

    };


    /* Table borders */

    const noBorder = {

      style: D.BorderStyle.NONE,

      size: 0,

      color: 'FFFFFF'

    };


    const border = {

      style: D.BorderStyle.SINGLE,

      size: 6,

      color

    };


    const borders = {

      top: border,

      bottom: border,

      left: border,

      right: border

    };


    const emptyBorders = {

      top: noBorder,

      bottom: noBorder,

      left: noBorder,

      right: noBorder

    };


    const cell = (children, boxed = false) => {

      return new D.TableCell({

        children,

        width: {

          size: 50,

          type: D.WidthType.PERCENTAGE

        },

        borders:
          boxed ? borders : emptyBorders,

        margins: {

          top: 120,

          bottom: 120,

          left: 150,

          right: 150

        }

      });

    };


    /* University logo */

    const logo = await this.img(
      'assets/baust-logo.png',
      90
    );

    if (!logo) {

      throw new Error(
        'BAUST logo could not be loaded.'
      );

    }


    const children = [];


    children.push(

      paragraph(

        new D.ImageRun({

          type: 'png',

          data: logo.buf,

          transformation: {

            width: logo.w,

            height: logo.h

          }

        }),

        {

          align: alignment.CENTER,

          after: 180

        }

      )

    );


    /* Institutional heading */

    children.push(

      paragraph(

        text(fixed.dept, {

          bold: true,

          size: 15,

          color

        }),

        {

          align: alignment.CENTER,

          after: 100

        }

      ),


      paragraph(

        text(fixed.uni, {

          bold: true,

          size: 13,

          color

        }),

        {

          align: alignment.CENTER,

          after: 500

        }

      )

    );


    /* Document title */

    children.push(

      paragraph(

        text(docLabel(doc, bengali), {

          bold: true,

          size: 30,

          color

        }),

        {

          align: alignment.CENTER,

          after: 450

        }

      )

    );


    /* Academic details */

    children.push(

      field(
        labels.cTitle,
        doc.courseTitle
      ),

      field(
        labels.cCode,
        doc.code
      )

    );


    if (doc.expNo) {

      children.push(

        field(
          kindNo(doc, bengali),
          number(doc.expNo)
        )

      );

    }


    children.push(

      field(
        kindName(doc, bengali),
        doc.title
      )

    );


    if (doc.desc) {

      children.push(

        paragraph(
          text(doc.desc, { size: 13 })
        )

      );

    }


    children.push(

      paragraph(
        text(''),
        { after: 500 }
      )

    );


    /* Student information */

    const students = [];

    const teachers = [];


    state.students.forEach((student, index) => {

      students.push(

        paragraph(

          text(
            `${labels.name}: ${student.name}`
          ),

          {

            before: index > 0 ? 150 : 0

          }

        ),

        paragraph(

          text(
            `${labels.id}: ${number(student.id)}`
          )

        )

      );


      /* Full format for regular documents */

      if (!compact) {

        students.push(

          paragraph(

            text(

              `${labels.level}: ${number(student.level)}    ` +

              `${labels.term}: ${number(student.term)}`

            )

          ),

          paragraph(

            text(

              `${labels.batch}: ${number(student.batch)}`

            )

          )

        );

      }

    });


    /* Dates */

    students.push(

      paragraph(

        text(

          `${labels.dExp}: ${fmtDate(doc.expDate, bengali)}`

        ),

        { before: 200 }

      ),

      paragraph(

        text(

          `${labels.dSub}: ${fmtDate(doc.subDate, bengali)}`

        )

      )

    );


    /* Teacher information */

    state.teachers.forEach((teacher, index) => {

      teachers.push(

        paragraph(

          text(
            `${labels.tName}: ${teacher.name}`
          ),

          {

            before: index > 0 ? 150 : 0

          }

        ),

        paragraph(

          text(

            `${labels.desig}: ${desigOf(teacher.desig, bengali)}`

          )

        )

      );

    });


    teachers.push(

      paragraph(

        text(`${labels.sig}:`),

        { before: 500 }

      )

    );


    /* Information table */

    children.push(

      new D.Table({

        width: {

          size: 100,

          type: D.WidthType.PERCENTAGE

        },

        borders: {

          ...emptyBorders,

          insideHorizontal: noBorder,

          insideVertical: noBorder

        },

        rows: [

          new D.TableRow({

            children: [

              cell([

                paragraph(

                  text(`${labels.by}:`, {

                    bold: true,

                    size: 14,

                    color

                  })

                )

              ]),

              cell([

                paragraph(

                  text(`${labels.to}:`, {

                    bold: true,

                    size: 14,

                    color

                  })

                )

              ])

            ]

          }),


          new D.TableRow({

            children: [

              cell(students, true),

              cell(teachers, true)

            ]

          })

        ]

      })

    );


    /* A4 page border */

    const pageBorder = {

      style: state.template === 4

        ? D.BorderStyle.DOUBLE

        : D.BorderStyle.SINGLE,

      size: 6,

      color,

      space: 24

    };


    /* Generate Word document */

    const wordDocument = new D.Document({

      sections: [{

        properties: {

          page: {

            size: {

              width: 11906,

              height: 16838

            },

            margin: {

              top: 1134,

              bottom: 1134,

              left: 1134,

              right: 1134

            },

            borders: {

              pageBorders: {

                display: 'allPages',

                offsetFrom: 'page'

              },

              pageBorderTop: pageBorder,

              pageBorderBottom: pageBorder,

              pageBorderLeft: pageBorder,

              pageBorderRight: pageBorder

            }

          }

        },

        children

      }]

    });


    const blob =
      await D.Packer.toBlob(wordDocument);


    this.save(

      blob,

      this.fname('docx')

    );

  }

};
