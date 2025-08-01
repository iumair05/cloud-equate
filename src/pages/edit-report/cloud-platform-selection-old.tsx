/* eslint-disable react-hooks/exhaustive-deps */
import RegionSelect from 'components/ui-elements/region-select/region-select';
import VendorSelect from 'components/ui-elements/vendor-select/vendor-select';
import { CloudVendor } from 'entities/enums';
import { CloudOptionsModel, InstanceModel } from 'entities/models';
import { Region } from 'entities/models/report';
import { t } from 'i18next';
import { useEffect } from 'react';
import { Card, Col, Container, Form, Row } from 'react-bootstrap';
import { UserHelper } from 'utils';
import CloudOptionsForm from './cloud-options-form';

interface ICloudPlatFormProps {
  activeStep: number,
  primaryRegion: Region | null,
  backupRegion: Region | null, 
  options: CloudOptionsModel,
  setOptions: React.Dispatch<React.SetStateAction<CloudOptionsModel>>, 
  cloudVendor: CloudVendor | null,
  region : any,
  setRegion: React.Dispatch<React.SetStateAction<any>>,
  recoveryRegion : any, 
  setRecoveryRegion : React.Dispatch<React.SetStateAction<any>>,
  setPrimaryDBServerInstance: React.Dispatch<React.SetStateAction<InstanceModel | null>>,
  setCloudVendor: React.Dispatch<React.SetStateAction<CloudVendor | null>>
  setPrimaryRegion: React.Dispatch<React.SetStateAction<Region | null>>
  setBackupRegion: React.Dispatch<React.SetStateAction<Region | null>>
}

const CloudPlatformSelection = ({ activeStep, setCloudVendor, setPrimaryRegion, setBackupRegion, primaryRegion, backupRegion,
  options,
  setOptions,
  cloudVendor,
  region,
  setRegion,
  recoveryRegion,
  setRecoveryRegion,
  setPrimaryDBServerInstance
}: ICloudPlatFormProps) => {

  // GET REGIONS DATA FROM LOCAL STORAGE
  const reportsData = UserHelper.getRegions();
  // FUNCTION TO HANDLE CLOUD VENDOR INPUT DATA
  const onChangeCloudVendor = (vendor: CloudVendor) => {
    setCloudVendor(vendor);
    setPrimaryRegion(null);
    setBackupRegion(null);
  };


  const areRegionsIdsEqual = primaryRegion?.id === backupRegion?.id;

  useEffect(() => {
    if (areRegionsIdsEqual && primaryRegion && backupRegion) {
      console.error("Primary and backup regions must have different ids.");
    }
  }, [primaryRegion, backupRegion]);


  // FUNCTION TO HANDLE REGION DATA
  const handleChangeRegion = (e: any) => {
    setPrimaryDBServerInstance(null);
    const selectedOption = e[0] === undefined ? null : e[0];
    setPrimaryRegion(selectedOption);

    
  }

  // FUNCTION TO HANDLE RECOVERY DATA
  const handleChangeRecovery = (e: any) => {
    setPrimaryDBServerInstance(null);
    const selectedOption = e[0] === undefined ? null : e[0];
    setBackupRegion(selectedOption);

  }

  // SET THE DATA IN THE REGION AND RECOVERY REGION STATES ON CHANGE OF REGIONS
  useEffect(() => {
    // if (!primaryRegion && !backupRegion) {
      if (cloudVendor === CloudVendor.AWS) {
        const data = reportsData?.regions?.filter((regions: { vendor: CloudVendor; }) => regions?.vendor === CloudVendor.AWS)
        setRegion(data)
        setRecoveryRegion(data)
      }
      if (cloudVendor === CloudVendor.GCP) {
        const data = reportsData?.regions?.filter((regions: { vendor: CloudVendor; }) => regions?.vendor === CloudVendor.GCP)
        setRegion(data)
        setRecoveryRegion(data)
      }
      if (cloudVendor === CloudVendor.AZURE) {
        const data = reportsData?.regions?.filter((regions: { vendor: CloudVendor; }) => regions?.vendor === CloudVendor.AZURE)
        setRegion(data)
        setRecoveryRegion(data)
      }
    // }
  }, [cloudVendor])

  const handleOptionChange = (option: object) => {
    setOptions((prevOptions: CloudOptionsModel) => ({
      ...prevOptions,
      ...option
    }));
  };

  return (
    <>
    <Row>
      {/* General options */}
      <Col className="mb-3" md="4" sm="12">
        <CloudOptionsForm options={options} handleOptionChange={handleOptionChange}/>
      </Col>
      {/* Cloud platform related options */}
      <Col className="mb-3" md="8" sm="12">
        <Card>
          <Card.Header>{t('pages.reports.cloudVendor.cloudPlatformSelection')}</Card.Header>
          <Card.Body>
            <Form.Group className="mb-3">
      
              <VendorSelect value={cloudVendor} onChange={onChangeCloudVendor} label={t('pages.reports.editReport.cloudVendor')} toolTipText='Tooltip Info' />
            </Form.Group>
            <Row>
              <Col>
                <Form.Group className="mb-3">
     
                  <RegionSelect
                    id="primaryRegion"
                    label={t('pages.reports.cloudVendor.cloudPlatformSelectionLabel.primaryRegion')}
                    toolTipText='Tooltip Info'
                    value={primaryRegion}
                    onChange={handleChangeRegion}
                    option={region}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                  />
             
                </Form.Group>
              </Col>
              <Col>
                {
                  options.includeDR && <Form.Group className="mb-3">
      
                    <RegionSelect
                      id="backupRegion"
                      label={t('pages.reports.cloudVendor.cloudPlatformSelectionLabel.disasterRecoveryRegion')}
                      toolTipText='Tooltip Info'
                      value={backupRegion}
                      onChange={handleChangeRecovery}
                      option={recoveryRegion}
                      vendor={cloudVendor}
                      disabled={!cloudVendor || !options.includeDR}
                    />
        
                  </Form.Group>
                }
              </Col>
            </Row>

              {areRegionsIdsEqual && primaryRegion && backupRegion && (
                <div className="text-danger text-center">Primary Region and Recovery Region should not be same.</div>
              )}

          </Card.Body>
        </Card>
      </Col>
    </Row>
    </>
  );
};

export default CloudPlatformSelection;
