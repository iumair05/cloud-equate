import * as Yup from 'yup';

export const DbFormvalidationSchema= Yup.object({

  primaryDBServerInstance: Yup.string().required(),
 storageSpace: Yup.number().required().positive(),
  dbHaCount: Yup.number().positive().required(),

});



export const initialValues = {
    gcpserver: {
      DbandAppsConfig: {
        primaryDBServerInstance: '',
        storageSpace: '',
        
        OperatingSystem:"",
        dbHaCount: '',
        AppServerConfigurations: [{
          primaryDBServerInstance: '',
          storageSpace: '',
          dbHaCount: '',
        }
        ] 
      }
    }
    // Include other initial values here
  };
// export const DbFormvalidationSchema = Yup.object({
//   gcpserver: Yup.object({
//     DbandAppsConfig: Yup.object({
//      // primaryDBServerInstance: Yup.().nullable().required(),
//      storageSpace: Yup.number().positive().nullable().required(),

//     dbHaCount: Yup.number().positive().nullable().required(),
//       AppServerConfigurations: Yup.array().of(
//         Yup.object({
//           //primaryAppServerInstance: Yup.string().nullable().required(),
//      storageSpace: Yup.number().positive().nullable().required(),
//       appServerCount: Yup.number().positive().nullable().required(),
//         })
//       ),
//     }),
//   }),
//   // Add more fields or nested objects as needed
// });



// export const DbFormvalidationSchema = Yup.object().shape({
//   additionalInfrastructure: Yup.array().of(
//     // Define the schema for items in additionalInfrastructure here
//     // Example:
//     Yup.object().shape({
//       // Attributes of additional infrastructure objects
//     })
//   ),
//   containerConfig: Yup.object().shape({
//     containerName: Yup.string().required(),
//     primaryRegionId: Yup.string().required(),
//     backupRegionId: Yup.string().nullable(), // Assuming it can be null
//     appOsLicenseModel: Yup.string().required(),
//     dbOsLicenseModel: Yup.string().required(),
//     includeDR: Yup.boolean(),
//     supportedDrSites: Yup.mixed().nullable(), // Use mixed type for nullable fields without a specific type
//     vendor: Yup.string().required(),
//     step: Yup.number().required(),
//     appOperatingSystem: Yup.string().required(),
//     dbOperatingSystem: Yup.string().required(),
//     awsConfiguration: Yup.object().shape({
//       paymentOption: Yup.mixed().nullable(),
//       tenancy: Yup.string().required(),
//       reservationTerm: Yup.mixed().nullable(),
//       purchaseOption: Yup.string().required(),
//     }).nullable(), // awsConfiguration can be null
//     azureConfiguration: Yup.mixed().nullable(),
//     gcpConfiguration: Yup.mixed().nullable(),
//   }),
//   landscapes: Yup.array().of(
//     Yup.object().shape({
//       id: Yup.number().required(),
//       tierName: Yup.string().required(),
//       SizingReports: Yup.array().of(
//         Yup.object().shape({
//           id: Yup.string().required(),
//           sid: Yup.string().required(),
//           memoryRequirement: Yup.string().required(),
//           DbandAppsConfig: Yup.object().shape({
//             id: Yup.string().required(),
//             primaryDBServerInstance: Yup.string().required(),
//             backupDBServerInstance: Yup.string().nullable(),
//             dbOperatingSystem: Yup.string().required(),
//             dbHaCount: Yup.number().required(),
//             enableDR: Yup.boolean().required(),
//             storageCode: Yup.string().required(),
//             storageType: Yup.string().required(),
//             cpu: Yup.string().required(),
//             storageSpace: Yup.number().required(),
//             ram: Yup.string().required(),
//             dbHaCountDR: Yup.number().required(),
//             AppServerConfigurations: Yup.array().of(
//               Yup.object().shape({
//                 // Define app server configurations schema here
//                 storageSpaceDR: Yup.number().required(),
//                 // Add other fields similarly
//               })
//             ),
//           }),
//         })
//       ),
//     })
//   ),
// });
