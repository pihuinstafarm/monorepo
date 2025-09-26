// BUILD ERROR
import { Router } from "express";
import type { parseDateObject, PropertyApiRequestBody } from "../../types.ts";
import { PropertyController } from "../controller/PropertyController.ts";
import type { RequestWithUid } from "../middleware/auth.ts";
import { DateTime } from "luxon";

const propertyRouter = Router();

propertyRouter.post("/getPropertiesDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getPropertiesDb"];

  new PropertyController(req.uid)
    .getPropertiesDb()
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      console.log("****** backend->property.routes->/getPropertiesDb -> error ******")
      next(err);
    });
});

propertyRouter.post("/getOnePropertyDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getOnePropertyDb"];

  new PropertyController(req.uid)
    .getOnePropertyDb(body.id)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/getPropertyTypesDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getPropertyTypes"];

  new PropertyController(req.uid)
    .getPropertyTypesDb()
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/createPropertyDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["createPropertyDb"];
  new PropertyController(req.uid)
    .createPropertyDb(body)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/editPropertyDetailDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["editPropertyDetailDb"];

  new PropertyController(req.uid)
    .editPropertyDetailDb(body.id, body.data)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/getCustomPricingDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getCustomPricingDb"];

  new PropertyController(req.uid)
    .getCustomPricingDb(body.propertyId, body.month, body.year)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/addCustomPricingDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["addCustomPricingDb"];

  new PropertyController(req.uid)
    .addCustomPricingDb(
      body.propertyId,
      body.startDate,
      body.endDate,
      body.price
    )
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

// propertyRouter.post("/getPropertyFeesDb", (_req, res, next) => {
//   let req = _req as RequestWithUid;
//   const body = req.body as PropertyApiRequestBody["getPropertyFeesDb"];

//   new PropertyController(req.uid)
//     .getPropertyFeesDb(body.propertyId)
//     .then((result) => {
//       res.json(result);
//     })
//     .catch((err) => {
//       next(err);
//     });
// });

// propertyRouter.post("/savePropertyFeesDb", (_req, res, next) => {
//   let req = _req as RequestWithUid;
//   const body = req.body as PropertyApiRequestBody["savePropertyFeesDb"];

//   new PropertyController(req.uid)
//     .savePropertyFeesDb(body.propertyId, body.data)
//     .then((result) => {
//       res.json(result);
//     })
//     .catch((err) => {
//       next(err);
//     });
// });

// propertyRouter.post("/getTaxOptionsDb", (_req, res, next) => {
//   let req = _req as RequestWithUid;
//   const body = req.body as PropertyApiRequestBody["getTaxOptionsDb"];

//   new PropertyController(req.uid)
//     .getTaxOptionsDb(body.propertyId)
//     .then((result) => {
//       res.json(result);
//     })
//     .catch((err) => {
//       next(err);
//     });
// });

// propertyRouter.post("/saveTaxOptionsDb", (_req, res, next) => {
//   let req = _req as RequestWithUid;
//   const body = req.body as PropertyApiRequestBody["saveTaxOptionsDb"];

//   new PropertyController(req.uid)
//     .saveTaxOptionsDb(body.propertyId, body.data)
//     .then((result) => {
//       res.json(result);
//     })
//     .catch((err) => {
//       next(err);
//     });
// });

propertyRouter.post("/getBlockedDatesDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getBlockedDatesDb"];

  new PropertyController(req.uid)
    .getBlockedDatesDb(body.propertyId, body.month, body.year)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/blockDatesDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["blockDatesDb"];

  new PropertyController(req.uid)
    .blockDatesDb(body.propertyId, body.startDate, body.endDate)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/unblockDatesDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["unblockDatesDb"];

  new PropertyController(req.uid)
    .unblockDatesDb(body.propertyId, body.startDate, body.endDate)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/getDateStatusDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getDateStatusDb"];

  new PropertyController(req.uid)
    .getDateStatusDb(body.propertyId, body.year, body.month)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/getPropertyOwners", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getPropertyOwners"];

  new PropertyController(req.uid)
    .getPropertyOwners(body.propertyId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/addPropertyOwner", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["addPropertyOwner"];

  new PropertyController(req.uid)
    .addPropertyOwner(body.propertyId, body.ownerPhoneNumber)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/removePropertyOwner", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["removePropertyOwner"];

  new PropertyController(req.uid)
    .removePropertyOwner(body.propertyId, body.ownerId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/getPropertyManagers", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getPropertyManagers"];

  new PropertyController(req.uid)
    .getPropertyManagers(body.propertyId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/addPropertyManager", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["addPropertyManager"];

  new PropertyController(req.uid)
    .addPropertyManager(body.propertyId, body.managerPhoneNumber)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/removePropertyManager", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["removePropertyManager"];

  new PropertyController(req.uid)
    .removePropertyManager(body.propertyId, body.managerId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/getPropertyCaretakers", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getPropertyCaretakers"];

  new PropertyController(req.uid)
    .getPropertyCaretakers(body.propertyId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/addPropertyCaretaker", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["addPropertyCaretaker"];

  new PropertyController(req.uid)
    .addPropertyCaretaker(body.propertyId, body.caretakerPhoneNumber)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/removePropertyCaretaker", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["removePropertyCaretaker"];

  new PropertyController(req.uid)
    .removePropertyCaretaker(body.propertyId, body.caretakerId)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/getBankDetailsDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["getBankDetailsDb"];

  new PropertyController(req.uid)
    .getBankDetailsDb()
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

propertyRouter.post("/saveBankDetailsDb", (_req, res, next) => {
  let req = _req as RequestWithUid;
  const body = req.body as PropertyApiRequestBody["saveBankDetailsDb"];

  new PropertyController(req.uid)
    .saveBankDetailsDb(body.data)
    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      next(err);
    });
});

export { propertyRouter };
