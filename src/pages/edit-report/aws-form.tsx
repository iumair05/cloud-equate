import { CustomSelect } from 'components';
import { CloudVendor, InstanceTenancyAWS, OperatingSystem, OsLicenseModel, PaymentOptionAWS, PurchaseOptionAWS, ReservationTerm } from 'entities/enums';
import { Option } from "entities/models";
import { AwsInputModel } from 'entities/models/quotation';
import { t } from 'i18next';
import React, { ChangeEvent } from 'react';
import { Card, Col, Form, Row } from 'react-bootstrap';

interface IServerSelection {
   serverInstance: AwsInputModel,
   setServerInstance: React.Dispatch<React.SetStateAction<AwsInputModel>>,
   cloudVendor: CloudVendor | null,
}

const AwsForm = ({ serverInstance, setServerInstance, cloudVendor }: IServerSelection) => {


   const reservationTermOptions: Option[] = [{
      label: '1 Year',
      value: ReservationTerm.ONE_YEAR,
   }, {
      label: '3 Years',
      value: ReservationTerm.THREE_YEARS,
   }];

   const osLicenseModelOptions: Option[] = [{
      label: 'Bring Your Own License',
      value: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
   }, {
      label: 'No License Required',
      value: OsLicenseModel.NO_LICENSE_REQUIRED,
   }];

   const paymentOptions: Option[] = [{
      label: 'No Upfront',
      value: PaymentOptionAWS.NO_UPFRONT,
   }, {
      label: 'Partial Upfront',
      value: PaymentOptionAWS.PARTIAL_UPFRONT,
   },
   {
      label: 'All Upfront',
      value: PaymentOptionAWS.ALL_UPFRONT,
   }];

   const tenancyOptions: Option[] = [{
      label: 'Dedicated',
      value: InstanceTenancyAWS.DEDICATED,
   }, {
      label: 'Host',
      value: InstanceTenancyAWS.HOST,
   },
   {
      label: 'Shared',
      value: InstanceTenancyAWS.SHARED,
   }];

   const purchaseOptions: Option[] = [
  //   {
  //     label: 'Standard Reserved Instances',
  //     value: PurchaseOptionAWS.COMPUTE_SAVINGS_PLAN,
  //  }, {
  //     label: 'EC2 Instance Savings Plan',
  //     value: PurchaseOptionAWS.EC2_INSTANCE_SAVINGS_PLAN,
  //  },
   {
      label: 'On Demand',
      value: PurchaseOptionAWS.ON_DEMAND,
   },
   ];


   const onSelect = (e: ChangeEvent<HTMLSelectElement>) => {
      const selectedValue = e?.target?.value;

      if (selectedValue === PurchaseOptionAWS.ON_DEMAND || selectedValue === PurchaseOptionAWS.SPOT_INSTANCE) {
         setServerInstance((prev: any) => ({
            ...prev,
            reservationTerm: null,
            paymentOption: null,
            [e?.target?.name]: selectedValue
         }));
      }
      //  else if (selectedValue === OperatingSystem.LINUX) {
      //    setServerInstance((prev: any) => ({
      //       ...prev,
      //       osLicenseModel: null,
      //       [e?.target?.name]: selectedValue
      //    }));
      // }
      //  else if (selectedValue === OperatingSystem.WINDOWS) {
      //    setServerInstance((prev: AwsInputModel) => ({
      //       ...prev,
      //       osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
      //       [e?.target?.name]: selectedValue
      //    }));
      // } 
      else {
         setServerInstance((prev: AwsInputModel) => ({
            ...prev,
            reservationTerm: prev?.reservationTerm === null ? 1 : prev?.reservationTerm,
            paymentOption: prev?.paymentOption === null ? PaymentOptionAWS.ALL_UPFRONT : prev?.paymentOption,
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
                  {/* <Form.Select
                     name='operatingSystem'
                     value={serverInstance.operatingSystem}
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

                        <CustomSelect name='tenancy'
                           value={serverInstance.tenancy}
                           toolTipText='Tooltip Info'
                           label={t('pages.reports.instanceSelection.tenancy')}
                           onChange={(e) => onSelect(e)} options={tenancyOptions
                              .filter((item) =>
                                 cloudVendor === CloudVendor.AWS &&
                                 (item.value === InstanceTenancyAWS.SHARED)
                              )} />
                     </Form.Group>
                  </Col>
                  <Col>
                     <Form.Group className="mb-3">

                        <CustomSelect name='purchaseOption'
                           value={serverInstance.purchaseOption}
                           toolTipText='Tooltip Info'
                           label={t('pages.reports.instanceSelection.purchaseOption')}
                           onChange={(e) => onSelect(e)} options={purchaseOptions} />
                     </Form.Group>
                  </Col>
               </Row>
               {/* {
                  (serverInstance.purchaseOption !== PurchaseOptionAWS.ON_DEMAND) &&
                  serverInstance.purchaseOption !== PurchaseOptionAWS.SPOT_INSTANCE &&
                  <Row>
                     <Col>
                        <Form.Group className="mb-3">

                           <CustomSelect name='reservationTerm'
                              value={serverInstance.reservationTerm}
                              toolTipText='Tooltip Info'
                              label={t('pages.reports.instanceSelection.reservationTerm')}
                              onChange={(e) => onSelect(e)} options={reservationTermOptions} />
                        </Form.Group>
                     </Col>
                     <Col>
                        <Form.Group className="mb-3">

                           <CustomSelect name='paymentOption'
                              value={serverInstance.paymentOption}
                              toolTipText='Tooltip Info'
                              label={t('pages.reports.instanceSelection.paymentOption')}
                              onChange={(e) => onSelect(e)} options={paymentOptions} />
                        </Form.Group>
                     </Col>
                  </Row>} */}
               {/* {
                  serverInstance.operatingSystem === OperatingSystem.WINDOWS &&
                  <Row>
                     <Col>
                        <Form.Group className="mb-3">

                           <CustomSelect            name='osLicenseModel'
                              value={serverInstance.osLicenseModel}
                              toolTipText='Tooltip Info'
                              label={t('pages.reports.instanceSelection.osLicenseModel')}
                              onChange={(e) => onSelect(e)} options={osLicenseModelOptions} />
                        </Form.Group>
                     </Col>
                     <Col>
                     </Col>
                  </Row>
               } */}
            </Card.Body>
         </Card>
      </div>
   );
};

export default AwsForm;