import { CustomSelect } from 'components';
import { CloudVendor, OperatingSystem, PaymentOptionAzure, PurchaseOptionAzure, TierOptionsAzure } from 'entities/enums';
import { AzureInputModel, Option } from "entities/models";
import { t } from 'i18next';
import React, { ChangeEvent } from 'react';
import { Card, Col, Form, Row } from 'react-bootstrap';

interface IServerSelection {
   serverInstanceAzure: AzureInputModel,
   setServerInstanceAzure: React.Dispatch<React.SetStateAction<AzureInputModel>>,
   cloudVendor: CloudVendor | null,
}

const AzureForm = ({ serverInstanceAzure, setServerInstanceAzure, cloudVendor }: IServerSelection) => {

   const tierOptions: Option[] = [{
      label: 'Basic',
      value: TierOptionsAzure.BASIC,
   }, {
      label: 'Standard',
      value: TierOptionsAzure.STANDARD,
   }];

   const paymentOptions: Option[] = [{
      label: 'Monthly',
      value: PaymentOptionAzure.MONTHLY,
   }, {
      label: 'Upfront',
      value: PaymentOptionAzure.UPFRONT,
   }];

   const purchaseOptions: Option[] = [{
      label: "Pay as you go",
      value: PurchaseOptionAzure.PAY_AS_YOU_GO,
   },

      // {
      //    label: "1 Years Savings Plan",
      //    value: PurchaseOptionAzure.ONE_YEARS_SAVINGS_PLAN,
      // },
      // {
      //    label: "3 Years Savings Plan",
      //    value: PurchaseOptionAzure.THREE_YEARS_SAVINGS_PLAN,
      // },
      // {
      //    label: "1 Year Reserved",
      //    value: PurchaseOptionAzure.ONE_YEAR_RESERVED,
      // },
      // {
      //    label: "3 Years Reserved",
      //    value: PurchaseOptionAzure.THREE_YEARS_RESERVED,
      // },

   ];


   const onSelect = (e: ChangeEvent<HTMLSelectElement>) => {
      const selectedValue = e?.target?.value;

      if (selectedValue === PurchaseOptionAzure.PAY_AS_YOU_GO) {
         setServerInstanceAzure((prev: any) => ({
            ...prev,
            paymentOption: null,
            [e?.target?.name]: selectedValue
         }));
      } else {
         setServerInstanceAzure((prev: AzureInputModel) => ({
            ...prev,
            [e?.target?.name]: selectedValue
         }));
      }
   }

   return (
      <div>
         <Card>
            <Card.Header>
               <div className='cloud-title'>
                  {t('pages.reports.instanceSelection.cloudOptions')}
                  {/* 
                  <Form.Select
              name='operatingSystem'
              value={serverInstanceAzure.operatingSystem}
              onChange={(e) => onSelect(e)}
              style={{ width: '200px' }}
            >
              {Object.entries(OperatingSystem).map(([key, val]) => (
                <option key={val} value={val}>
                  {val}
                </option>
              ))}
            </Form.Select> */}
               </div>
            </Card.Header>
            <Card.Body>
               <Row>
                  <Col>
                     <Form.Group className="mb-3">

                        <CustomSelect name='tierOptions'
                           value={serverInstanceAzure.tierOptions}

                           toolTipText='Tooltip Info'
                           label="Tier Option"
                           onChange={(e) => onSelect(e)} options={tierOptions} />
                     </Form.Group>
                  </Col>
                  <Col>
                     <Form.Group className="mb-3">

                        <CustomSelect name='purchaseOption'
                           value={serverInstanceAzure.purchaseOption}
                           toolTipText='Tooltip Info'
                           label={t('pages.reports.instanceSelection.purchaseOption')}
                           onChange={(e) => onSelect(e)} options={purchaseOptions} />
                     </Form.Group>
                  </Col>
               </Row>
               <Row>
                  {
                     serverInstanceAzure.purchaseOption !== PurchaseOptionAzure.PAY_AS_YOU_GO &&
                     <><Col>
                        <Form.Group className="mb-3">

                           <CustomSelect name='paymentOption'
                              value={serverInstanceAzure.paymentOption}
                              toolTipText='Tooltip Info'
                              label={t('pages.reports.instanceSelection.paymentOption')}
                              onChange={(e) => onSelect(e)} options={paymentOptions} />
                        </Form.Group>
                     </Col>
                        <Col>
                        </Col>
                     </>
                  }
               </Row>

            </Card.Body>
         </Card>
      </div>
   );
};

export default AzureForm;