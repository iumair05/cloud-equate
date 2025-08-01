import { useMutation } from '@apollo/client';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import { CustomButton } from 'components';
import { UPLOAD_SIZING_MUTATION,UPLOAD_SIZING_MUTATION_Array  } from 'graphql/mutations';
import { useNavigation, useTranslate } from 'hooks';
import { APP_ROUTES } from 'router/routes';
import { UserHelper } from 'utils';
// import { useState } from 'react';
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';



type FormData = {
  file: File[];
};

const SizingReportUpload = () => {
  const t = useTranslate();
  const goto = useNavigation();
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({});

  const onDrop = useCallback((acceptedFiles:any) => {
    // setUploadedFiles(acceptedFiles);
    setUploadedFiles((prevFiles) => [...prevFiles, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    // accept: '.txt,text/plain',
    accept: ['.txt', 'text/plain'] as any, 
    multiple: true,
  });
  const [uploadSizingMutation, { loading }] = useMutation(UPLOAD_SIZING_MUTATION_Array , {
    onCompleted: async ({ uploadSizing: { id } }) => {
      // Set id in local storage
     
      UserHelper.storeSizingReportId(id);

      // Show message
      toast.success(t('pages.home.message.success.fileUpload'));

      // Navigate to register page
      goto(APP_ROUTES.REGISTER);
    },
    onError: async (error) => {
      console.log(error);
    },
  });

  const onSubmit = handleSubmit(async (data: any) => {
    const files = data.file;
//     // API Call
    // uploadSizingMutation({ variables: { input: { file: files[0] } } });
const filesArray = Array.from(files);
if (filesArray.length > 0) {
  const inputObject = {
    containerId: null,  
    files: filesArray.map(file => file),
  };
  try {
    // Use the inputArray in your mutation
    await uploadSizingMutation({
      variables: { input: inputObject},
    });
  } catch (error) {
    // Handle error
    console.error('Error uploading files:', error);
  }
}
  });

  return (
    <Form onSubmit={onSubmit}>
      <Container>
        <Row>
          
          <Col xs={12} md={6} className="mb-2">
            <Form.Control
              type="file"
              multiple
              accept=".txt,text/plain"
              aria-label="file-upload"
              isInvalid={!!errors.file}
              {...register('file', { required: true })}
            />
          </Col>
          <Col xs={12} md={6} className="mb-2">
            <CustomButton variant="primary" className="mx-1" type="submit" isLoading={loading}>
              {t('common.button.upload')}
            </CustomButton>
            <Link to={APP_ROUTES.MANUAL_INPUT}>
              <Button variant="outline-secondary" type="button">
                {t('pages.home.button.continueWithoutSizing')}
              </Button>
            </Link>
          </Col>
        </Row>
      </Container>
    </Form>
  );
};

export default SizingReportUpload;
