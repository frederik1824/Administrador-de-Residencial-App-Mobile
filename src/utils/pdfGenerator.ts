import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export interface MobileStatementData {
    residentName: string;
    unit: string;
    date: string;
    payments: any[];
    residentialName: string;
    residentialAddress?: string;
    residentialPhone?: string;
    residentialEmail?: string;
}

export const generateMobileStatementPDF = async (data: MobileStatementData) => {
    const totalPending = data.payments
        .filter((p: any) => p.status === 'Pendiente' || p.status === 'Vencido' || p.status === 'Pendientes')
        .reduce((acc: any, p: any) => acc + parseFloat(String(p.amount || "0").replace(/[^0-9.-]+/g, "")), 0);

    const totalPaid = data.payments
        .filter((p: any) => p.status === 'Pagado')
        .reduce((acc: any, p: any) => acc + parseFloat(String(p.amount || "0").replace(/[^0-9.-]+/g, "")), 0);

    const contactInfo = [data.residentialPhone, data.residentialEmail].filter(Boolean).join(' | ');

    const html = `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
        <style>
            body { 
                font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; 
                padding: 40px; 
                color: #334155; 
            }
            h1 { color: #0f172a; font-size: 28px; margin-bottom: 5px; }
            h2 { color: #137fec; font-size: 22px; margin-top: 0; }
            .header-info { color: #64748b; font-size: 14px; margin-bottom: 30px; }
            
            .info-box {
                background-color: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 30px;
                display: flex;
                justify-content: space-between;
            }
            .info-box div { flex: 1; }
            .info-label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: bold; margin-bottom: 4px; }
            .info-value { font-size: 16px; color: #0f172a; font-weight: bold; }
            
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
            th, td { border-bottom: 1px solid #e2e8f0; padding: 12px 8px; text-align: left; }
            th { 
                background-color: #f1f5f9; 
                color: #475569; 
                font-weight: 600; 
                text-transform: uppercase; 
                font-size: 12px;
                border-top: 1px solid #e2e8f0;
            }
            .status-badge {
                padding: 4px 8px;
                border-radius: 9999px;
                font-size: 11px;
                font-weight: bold;
                display: inline-block;
            }
            .status-paid { background-color: #dcfce7; color: #166534; }
            .status-pending { background-color: #fee2e2; color: #991b1b; }
            
            .summary {
                margin-top: 40px;
                border-top: 2px solid #e2e8f0;
                padding-top: 20px;
                display: flex;
                justify-content: flex-end;
            }
            .summary-box { width: 300px; }
            .summary-row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 15px; }
            .summary-total { 
                display: flex; 
                justify-content: space-between; 
                margin-top: 15px; 
                padding-top: 15px; 
                border-top: 1px solid #e2e8f0; 
                font-size: 18px; 
                font-weight: bold; 
                color: #ef4444; 
            }
            .footer {
                margin-top: 60px;
                text-align: center;
                font-size: 12px;
                color: #94a3b8;
            }
        </style>
      </head>
      <body>
        <h1>${data.residentialName}</h1>
        <div class="header-info">
            ${data.residentialAddress ? `<div>${data.residentialAddress}</div>` : ''}
            ${contactInfo ? `<div>${contactInfo}</div>` : ''}
        </div>

        <h2>ESTADO DE CUENTA</h2>
        
        <div class="info-box">
            <div>
                <div class="info-label">Residente</div>
                <div class="info-value">${data.residentName}</div>
            </div>
            <div>
                <div class="info-label">Unidad</div>
                <div class="info-value">${data.unit}</div>
            </div>
            <div style="text-align: right;">
                <div class="info-label">Fecha Emisión</div>
                <div class="info-value">${data.date}</div>
            </div>
        </div>
        
        <table>
            <thead>
                <tr>
                    <th>Fecha</th>
                    <th>Ref</th>
                    <th>Concepto</th>
                    <th>Estado</th>
                    <th style="text-align: right;">Monto</th>
                </tr>
            </thead>
            <tbody>
                ${data.payments.map((p: any) => {
        const statusClass = (p.status === 'Pagado') ? 'status-paid' : 'status-pending';
        const numAmount = parseFloat(String(p.amount || "0").replace(/[^0-9.-]+/g, ""));
        return `
                    <tr>
                        <td>${p.date || p.dueDate || '-'}</td>
                        <td>${p.transactionId || '-'}</td>
                        <td>${p.title || 'Mantenimiento'}</td>
                        <td><span class="status-badge ${statusClass}">${p.status || 'Pendiente'}</span></td>
                        <td style="text-align: right;">$${numAmount.toFixed(2)}</td>
                    </tr>
                    `;
    }).join('')}
                ${data.payments.length === 0 ? '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #94a3b8;">No hay registros de pagos</td></tr>' : ''}
            </tbody>
        </table>

        <div class="summary">
            <div class="summary-box">
                <div class="summary-row">
                    <span>Total Pagado (Histórico):</span>
                    <span style="color: #16a34a; font-weight: bold;">$${totalPaid.toFixed(2)}</span>
                </div>
                <div class="summary-total">
                    <span>Balance Pendiente:</span>
                    <span>$${totalPending.toFixed(2)}</span>
                </div>
            </div>
        </div>

        <div class="footer">
            Este documento fue generado automáticamente por el sistema de administración.<br/>
            Para dudas o aclaraciones, favor contactar a la administración.
        </div>
      </body>
    </html>
    `;

    try {
        const { uri } = await Print.printToFileAsync({ html });
        console.log('PDF rendered to', uri);

        await Sharing.shareAsync(uri, {
            UTI: '.pdf',
            mimeType: 'application/pdf',
            dialogTitle: 'Descargar Estado de Cuenta'
        });

    } catch (error) {
        console.error("Error generating PDF", error);
        throw error;
    }
};
